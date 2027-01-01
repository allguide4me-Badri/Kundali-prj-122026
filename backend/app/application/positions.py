from app.application.time import resolve_local
from zoneinfo import ZoneInfo
from app.domain.models import EphemerisProvider
from app.domain.vedic import labels
from app.domain.vargas import divisional_charts
from app.domain.dasha import vimshottari


class PositionService:
    def __init__(self, engine: EphemerisProvider):
        self.engine = engine

    def execute(self, request) -> dict:
        utc = resolve_local(request.local_datetime, request.timezone, request.fold)
        sky = self.engine.calculate(utc, request.latitude, request.longitude, request.ayanamsa, request.nodes)
        return {"utc": utc.isoformat(), "timezone": request.timezone, "local_time": utc.astimezone(ZoneInfo(request.timezone)).isoformat(),
                "julian_day_ut": sky.julian_day_ut, "ayanamsa": request.ayanamsa,
                "ayanamsa_degrees": sky.ayanamsa_degrees, "nodes": request.nodes,
                "ascendant_longitude": sky.ascendant, "house_system": "whole_sign",
                "engine": {"name": self.engine.metadata.name, "version": sky.engine_version},
                "charts": divisional_charts(sky),
                "dasha": vimshottari(utc, next(p.longitude for p in sky.positions if p.name == "Moon")),
                "planets": [{"name": p.name, "longitude": p.longitude,
                             "latitude": p.latitude, "distance_au": p.distance_au,
                             "daily_speed": p.speed, "motion": "retrograde" if p.speed < 0 else "direct",
                             **labels(p.name, p.longitude, sky.ascendant)} for p in sky.positions]}
