from datetime import datetime, timezone
from threading import RLock

import swisseph3 as swe

from app.domain.models import Ayanamsa, NodeMode, RawPosition, Sky

_LOCK = RLock()


class SwissEphemeris:
    """Serialize settings and calls: safe even with process-global binding state."""

    def calculate(self, instant: datetime, latitude: float, longitude: float,
                  ayanamsa: Ayanamsa, nodes: NodeMode) -> Sky:
        if instant.tzinfo is None or instant.utcoffset() is None:
            raise ValueError("An aware datetime is required")
        utc = instant.astimezone(timezone.utc)
        if not 1200 <= utc.year <= 2399:
            raise ValueError("Supported ephemeris interval is 1200–2399 UTC")
        if not -90 < latitude < 90 or not -180 <= longitude <= 180:
            raise ValueError("Invalid geographic coordinates; poles are unsupported")
        mode = {Ayanamsa.LAHIRI: swe.SIDM_LAHIRI, Ayanamsa.RAMAN: swe.SIDM_RAMAN,
                Ayanamsa.KRISHNAMURTI: swe.SIDM_KRISHNAMURTI}[ayanamsa]
        bodies = (("Sun", swe.SUN), ("Moon", swe.MOON), ("Mars", swe.MARS),
                  ("Mercury", swe.MERCURY), ("Jupiter", swe.JUPITER),
                  ("Venus", swe.VENUS), ("Saturn", swe.SATURN),
                  ("Rahu", swe.MEAN_NODE if nodes == NodeMode.MEAN else swe.TRUE_NODE))
        with _LOCK:
            swe.set_sid_mode(mode)
            # utc_to_jd performs UTC -> UT1, including leap-second handling.
            _, jd = swe.utc_to_jd(utc.year, utc.month, utc.day, utc.hour, utc.minute,
                                  utc.second + utc.microsecond / 1e6, swe.GREG_CAL)
            flags = swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
            positions = []
            for name, body in bodies:
                try:
                    values, returned = swe.calc_ut(jd, body, flags)
                except swe.Error as exc:
                    raise RuntimeError("Swiss Ephemeris calculation failed") from exc
                # Swiss Ephemeris 3 aliases obsolete FLG_MOSEPH to FLG_SWIEPH.
                # Do not use the v2 Moshier-bit test with this binding.
                if returned & swe.FLG_SWIEPH != swe.FLG_SWIEPH:
                    raise RuntimeError("Requested Swiss ephemeris backend unavailable")
                positions.append(RawPosition(name, values[0] % 360, values[1], values[2], values[3]))
            rahu = positions[-1]
            positions.append(RawPosition("Ketu", (rahu.longitude + 180) % 360,
                                         -rahu.latitude, rahu.distance_au, rahu.speed))
            _, angles = swe.houses_ex(jd, latitude, longitude, b"W", swe.FLG_SIDEREAL)
            return Sky(jd, swe.get_ayanamsa_ut(jd), angles[0] % 360, tuple(positions), str(swe.version))


    def saturn_at(self, instant: datetime, ayanamsa: Ayanamsa) -> tuple[float, float]:
        """Geocentric sidereal Saturn longitude and speed; independent of location."""
        if instant.tzinfo is None or instant.utcoffset() is None:
            raise ValueError("An aware datetime is required")
        utc = instant.astimezone(timezone.utc)
        if not 1200 <= utc.year <= 2399:
            raise ValueError("Supported ephemeris interval is 1200-2399 UTC")
        mode = {Ayanamsa.LAHIRI: swe.SIDM_LAHIRI, Ayanamsa.RAMAN: swe.SIDM_RAMAN,
                Ayanamsa.KRISHNAMURTI: swe.SIDM_KRISHNAMURTI}[ayanamsa]
        with _LOCK:
            swe.set_sid_mode(mode)
            try:
                _, jd = swe.utc_to_jd(utc.year, utc.month, utc.day, utc.hour, utc.minute,
                                      utc.second + utc.microsecond / 1e6, swe.GREG_CAL)
                values, returned = swe.calc_ut(jd, swe.SATURN, swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED)
            except swe.Error as exc:
                raise RuntimeError("Swiss Ephemeris Saturn calculation failed") from exc
            if returned & swe.FLG_SWIEPH != swe.FLG_SWIEPH:
                raise RuntimeError("Requested Swiss ephemeris backend unavailable")
            return values[0] % 360, values[3]
