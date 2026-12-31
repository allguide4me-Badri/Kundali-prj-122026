from datetime import datetime, time, timedelta
from functools import lru_cache
from zoneinfo import ZoneInfo
from app.application.time import resolve_local
from app.domain.panchang import WEEKDAYS, elements, next_change, rahu_kalam
from app.domain.vedic import labels
from app.infrastructure.swiss import SwissEphemeris


class DailyService:
    def __init__(self, engine=None):
        self.engine = engine or SwissEphemeris()

    def execute(self, request):
        instant = resolve_local(request.local_datetime, request.timezone, request.fold)
        day = request.local_datetime.date()
        if not 1201 <= day.year <= 2398:
            raise ValueError("Daily Panchang supports local dates from 1201 through 2398")
        zone = ZoneInfo(request.timezone)
        start = resolve_local(datetime.combine(day, time()), request.timezone, 0)
        end = resolve_local(datetime.combine(day + timedelta(days=1), time()), request.timezone, 0)
        sunrise = self.engine.solar_event(start, request.latitude, request.longitude)
        sunset = self.engine.solar_event(start, request.latitude, request.longitude, setting=True)
        sunrise = sunrise if sunrise is not None and start <= sunrise < end else None
        sunset = sunset if sunset is not None and start <= sunset < end else None
        basis = sunrise or instant
        @lru_cache(maxsize=512)
        def pair(at):
            return self.engine.luminaries_at(at, request.ayanamsa)
        sun, moon = pair(basis)
        panchang = elements(sun, moon)
        angles = {"tithi": (lambda at: (pair(at)[1] - pair(at)[0]) % 360, 12),
                  "nakshatra": (lambda at: pair(at)[1], 40 / 3),
                  "yoga": (lambda at: sum(pair(at)) % 360, 40 / 3),
                  "karana": (lambda at: (pair(at)[1] - pair(at)[0]) % 360, 6)}
        for key, (angle, width) in angles.items():
            panchang[key]["ends_at"] = next_change(basis, angle, width)
        sky = self.engine.calculate(instant, request.latitude, request.longitude, request.ayanamsa, request.nodes)
        return {"date": day, "timezone": request.timezone, "latitude": request.latitude, "longitude": request.longitude,
                "instant": instant, "local_time": instant.astimezone(zone), "ayanamsa": request.ayanamsa, "nodes": request.nodes,
                "sunrise": sunrise, "sunset": sunset, "rahu_kalam": rahu_kalam(sunrise, sunset, day.weekday()),
                "panchang_at": basis, "panchang_basis": "Sunrise" if sunrise else "Selected time; no local sunrise",
                "weekday": WEEKDAYS[day.weekday()], "panchang": panchang,
                "planets": [{"name": p.name, "longitude": p.longitude, "daily_speed": p.speed,
                             "motion": "retrograde" if p.speed < 0 else "direct", **labels(p.name, p.longitude, sky.ascendant)} for p in sky.positions],
                "engine": {"name": "Swiss Ephemeris", "version": sky.engine_version},
                "sunrise_method": "Hindu disc centre; no refraction; geocentric; sea-level flat horizon",
                "sources": ["https://www.astro.com/swisseph/swephprg.htm", "https://packolkata.imd.gov.in/panchang/en/explanation", "https://www.drikpanchang.com/tutorials/panchang-utilities/rahu-kalam.html?lang=en"]}
