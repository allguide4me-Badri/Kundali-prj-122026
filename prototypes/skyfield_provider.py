"""EXPERIMENTAL: JPL-backed astronomy; not part of the application build.

Historical/future time-model and sidereal compatibility gates remain open.
The production composition root must not select this unvalidated prototype.
"""
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from math import atan2, cos, degrees, isfinite, radians, sin, tan
from pathlib import Path

import numpy as np
import skyfield
from skyfield.api import load, load_file
from skyfield.framelib import ecliptic_frame, ICRS_to_J2000
from skyfield.functions import rot_x
from skyfield.nutationlib import mean_obliquity

from app.domain.models import Ayanamsa, EngineMetadata, NodeMode, RawPosition, Sky


def circular_delta(a, b):
    return (a - b + 180) % 360 - 180


def mean_ecliptic_matrix(t):
    return rot_x(-radians(float(mean_obliquity(t.tdb)) / 3600)) @ t.precession_matrix() @ ICRS_to_J2000


class EpochAyanamsa:
    """An explicitly defined mean zodiac origin, propagated by IAU precession.

    Numerical conventions require independent historical validation before use.
    """

    def __init__(self, timescale, epoch_tt, longitude):
        self.origin = mean_ecliptic_matrix(timescale.tt_jd(epoch_tt))
        self.longitude = longitude

    def mean(self, t):
        equinox = self.origin @ mean_ecliptic_matrix(t).T[:, 0]
        return (self.longitude - degrees(atan2(equinox[1], equinox[0]))) % 360


class SkyfieldProvider:
    def __init__(self, kernel_path):
        path = Path(kernel_path)
        if not path.is_file():
            raise RuntimeError("Reviewed JPL ephemeris file is unavailable")
        self.ts = load.timescale(builtin=True)
        self.kernel = load_file(str(path))
        self.earth = self.kernel[399]
        self.bodies = (("Sun", 10), ("Moon", 301), ("Mars", 4),
                       ("Mercury", 1), ("Jupiter", 5), ("Venus", 2), ("Saturn", 6))
        # Lahiri J2000 value: Indian Astronomical Ephemeris 2027.
        # Raman/KP epoch conventions are candidates, not approved parity claims.
        self.ayanamsas = {
            Ayanamsa.LAHIRI: EpochAyanamsa(self.ts, 2451545.0, (23 + 51 / 60 + 25.532 / 3600)),
            Ayanamsa.RAMAN: EpochAyanamsa(self.ts, 2415020.0, 21 + 52 / 3600),
            Ayanamsa.KRISHNAMURTI: EpochAyanamsa(self.ts, 2415020.0, 22 + 21 / 60 + 50 / 3600),
        }
        self._planet = lru_cache(maxsize=4096)(self._planet_at)

    @property
    def metadata(self):
        return EngineMetadata("Skyfield / JPL DE441", skyfield.__version__,
                              ("https://rhodesmill.org/skyfield/", "https://ssd.jpl.nasa.gov/planets/eph_export.html"))

    def _time(self, instant):
        if instant.tzinfo is None or instant.utcoffset() is None:
            raise ValueError("An aware datetime is required")
        utc = instant.astimezone(timezone.utc)
        if not 1200 <= utc.year <= 2399:
            raise ValueError("Supported ephemeris interval is 1200-2399 UTC")
        t = self.ts.from_datetime(utc)
        # Pre-1972 dates use nominal UT1, since modern leap-second UTC did not
        # yet exist. Future UTC uses the last known leap offset; its prediction
        # uncertainty must be distinguished from numerical solver precision.
        if utc.year < 1972:
            day = (utc - datetime(2000, 1, 1, 12, tzinfo=timezone.utc)).total_seconds() / 86400 + 2451545
            return self.ts.ut1_jd(day)
        return t

    def _offset(self, t, ayanamsa):
        mean = self.ayanamsas[Ayanamsa(ayanamsa)].mean(t)
        nutation = degrees(float(t._nutation_angles_radians[0]))
        return mean, mean + nutation

    def _planet_at(self, instant, body, ayanamsa):
        t = self._time(instant)
        lat, lon, distance = self.earth.at(t).observe(self.kernel[body]).apparent().frame_latlon(ecliptic_frame)
        _, offset = self._offset(t, ayanamsa)
        return (float(lon.degrees - offset) % 360, float(lat.degrees), float(distance.au))

    def _with_speed(self, instant, body, ayanamsa):
        lon, lat, distance = self._planet(instant, body, ayanamsa)
        h = timedelta(minutes=1)
        # Kernel includes margins; the application's input validation is applied
        # at the requested instant. End-point handling is still to be validated.
        speed = circular_delta(self._planet(instant + h, body, ayanamsa)[0],
                               self._planet(instant - h, body, ayanamsa)[0]) * 720
        return lon, lat, distance, speed

    def _node_at(self, instant, ayanamsa, mode):
        t = self._time(instant)
        mean_offset, true_offset = self._offset(t, ayanamsa)
        if NodeMode(mode) == NodeMode.MEAN:
            centuries = (float(t.tt) - 2451545) / 36525
            # IERS 2010 lunar fundamental argument Omega, arcseconds.
            omega = (450160.398036 + centuries * (-6962890.5431 + centuries *
                     (7.4722 + centuries * (0.007702 - centuries * 0.00005939)))) / 3600
            return (omega - mean_offset) % 360, 0.0, 384400 / 149597870.7
        moon = (self.kernel[301] - self.earth).at(t)
        frame = ecliptic_frame.rotation_at(t)
        r = frame @ moon.position.au
        v = frame @ moon.velocity.au_per_d
        normal = np.cross(r, v)
        node = np.cross(np.array((0.0, 0.0, 1.0)), normal)
        longitude = degrees(atan2(node[1], node[0]))
        # Radius where the instantaneous two-body osculating orbit meets the
        # ascending-node direction. Earth+Moon GM: JPL DE441 kernel comments.
        mu = 8.9970113929473466e-10
        eccentricity = np.cross(v, normal) / mu - r / np.linalg.norm(r)
        radius = float(np.dot(normal, normal) / mu / (1 + np.dot(eccentricity, node / np.linalg.norm(node))))
        return (longitude - true_offset) % 360, 0.0, radius

    def luminaries_at(self, instant, ayanamsa):
        self._time(instant)
        return tuple(self._planet(instant, body, ayanamsa)[0] for body in (10, 301))

    def saturn_at(self, instant, ayanamsa):
        result = self._with_speed(instant, 6, ayanamsa)
        return result[0], result[3]

    def calculate(self, instant, latitude, longitude, ayanamsa, nodes):
        t = self._time(instant)
        if not isfinite(latitude) or not isfinite(longitude) or not -90 < latitude < 90 or not -180 <= longitude <= 180:
            raise ValueError("Invalid geographic coordinates; poles are unsupported")
        positions = [RawPosition(name, *self._with_speed(instant, body, ayanamsa)) for name, body in self.bodies]
        node_lon, node_lat, node_distance = self._node_at(instant, ayanamsa, nodes)
        h = timedelta(minutes=1)
        node_speed = circular_delta(self._node_at(instant + h, ayanamsa, nodes)[0],
                                    self._node_at(instant - h, ayanamsa, nodes)[0]) * 720
        positions.extend((RawPosition("Rahu", node_lon, node_lat, node_distance, node_speed),
                          RawPosition("Ketu", (node_lon + 180) % 360, -node_lat, node_distance, node_speed)))
        mean_offset, true_offset = self._offset(t, ayanamsa)
        sidereal = radians(float(t.gast) * 15 + longitude)
        eps = float(t._mean_obliquity_radians + t._nutation_angles_radians[1])
        ascendant = degrees(atan2(-cos(sidereal), sin(sidereal) * cos(eps) + tan(radians(latitude)) * sin(eps))) + 180
        return Sky(float(t.ut1), mean_offset, (ascendant - true_offset) % 360, tuple(positions), skyfield.__version__)

    def solar_event(self, after, latitude, longitude, setting=False):
        self._time(after)
        if not -90 < latitude < 90 or not -180 <= longitude <= 180:
            raise ValueError("Invalid geographic coordinates; poles are unsupported")
        lat = radians(latitude)

        def altitude(instant):
            t = self._time(instant)
            position = self.earth.at(t).observe(self.kernel[10]).apparent()
            ra, dec, _ = position.radec(epoch="date")
            hour_angle = radians(float(t.gast) * 15 + longitude - float(ra.hours) * 15)
            return sin(lat) * sin(float(dec.radians)) + cos(lat) * cos(float(dec.radians)) * cos(hour_angle)

        # Geocentric disc centre at altitude zero, without refraction/parallax.
        left = after
        old = altitude(left)
        for step in range(1, 290):
            right = after + timedelta(minutes=5 * step)
            new = altitude(right)
            crossing = old >= 0 > new if setting else old <= 0 < new
            if crossing:
                while (right - left).total_seconds() > 0.05:
                    mid = left + (right - left) / 2
                    if (altitude(mid) > 0) == setting:
                        left = mid
                    else:
                        right = mid
                return left + (right - left) / 2
            left, old = right, new
        return None
