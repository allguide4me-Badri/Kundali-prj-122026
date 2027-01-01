from calendar import monthrange
from datetime import datetime, time, timezone
from functools import lru_cache, partial

from app.application.positions import PositionService
from app.domain.insights import HOUSE_TOPICS, SOURCES, chart_patterns, planet_profiles
from app.domain.saturn import sade_sati, scan_saturn
from app.domain.vedic import SIGNS
from app.domain.models import EphemerisProvider


def shift_year(instant: datetime, years: int) -> datetime:
    year = instant.year + years
    return instant.replace(year=year, day=min(instant.day, monthrange(year, instant.month)[1]))


def saturn_schedule(engine: EphemerisProvider, ayanamsa, start: datetime, end: datetime) -> tuple:
    # Only public geocentric transit data are cached, never birth details.
    return tuple(scan_saturn(lambda t: engine.saturn_at(t, ayanamsa), start, end))


def active_periods(periods: list[dict], instant: datetime) -> list[dict]:
    for p in periods:
        if datetime.fromisoformat(p["visible_start"]) <= instant < datetime.fromisoformat(p["visible_end"]):
            return [p, *active_periods(p.get("subperiods", []), instant)]
    return []


class InsightsService:
    def __init__(self, engine: EphemerisProvider):
        self.positions = PositionService(engine)
        # One bounded, public-transit cache per provider/service. This avoids
        # cross-provider results and does not require providers to be hashable.
        self.saturn_schedule = lru_cache(maxsize=8)(partial(saturn_schedule, engine))

    def execute(self, request) -> dict:
        birth_request = request.model_copy()
        natal = self.positions.execute(birth_request)
        birth = datetime.fromisoformat(natal["utc"])
        reference = datetime.combine(request.as_of, time(12), tzinfo=timezone.utc)
        if birth > reference:
            raise ValueError("The birth moment must be on or before the reference date at 12:00 UTC")
        history_start, outlook_end = shift_year(reference, -5), shift_year(reference, 3)
        scan_start, scan_end = shift_year(reference, -12), shift_year(reference, 40)
        intervals = list(self.saturn_schedule(request.ayanamsa, scan_start, scan_end))
        by_name = {p["name"]: p for p in natal["planets"]}
        moon_sign = by_name["Moon"]["sign_number"] - 1
        saturn = sade_sati(intervals, moon_sign, reference)
        saturn["natal_moon_sign"] = SIGNS[moon_sign]
        saturn["saturn_sign"] = SIGNS[saturn["saturn_sign_number"] - 1]
        patterns = chart_patterns(natal["planets"], natal["ascendant_longitude"], request.manglik_include_second)
        profiles = planet_profiles(natal["planets"])
        profile_map = {p["name"]: p for p in profiles}
        dasha = natal["dasha"]
        current = active_periods(dasha["periods"], reference)
        timeline = []
        for offset in range(-5, 3):
            start, end = shift_year(reference, offset), shift_year(reference, offset + 1)
            segments = []
            for md in dasha["periods"]:
                for ad in md.get("subperiods", []):
                    lo = max(start, datetime.fromisoformat(ad["visible_start"]))
                    hi = min(end, datetime.fromisoformat(ad["visible_end"]))
                    if lo < hi:
                        segments.append({"start": lo, "end": hi, "mahadasha": md["lord"], "antardasha": ad["lord"]})
            windows = []
            for cycle in saturn["cycles"]:
                for w in cycle["windows"]:
                    lo, hi = max(start, birth, w["start"]), min(end, w["end"])
                    if lo < hi:
                        windows.append({"start": lo, "end": hi, "phase": w["phase"], "saturn_sign": SIGNS[w["sign"]]})
            row = {"start": start, "end": end, "kind": "review" if offset < 0 else "outlook",
                   "segments": segments, "sade_sati_windows": windows,
                   "status": "Before birth" if end <= birth else "Available" if segments else "Outside the 120-year Dasha coverage"}
            if segments and (datetime.fromisoformat(dasha["coverage_start"]) > start or datetime.fromisoformat(dasha["coverage_end"]) < end):
                row["coverage_note"] = "Only part of this interval is inside the birth-to-120-year Dasha window; the listed dates show the covered portion."
            if segments:
                lead = max(segments, key=lambda s: s["end"] - s["start"])
                lord = by_name[lead["mahadasha"]]
                profile = profile_map[lord["name"]]
                sub_profile = profile_map[lead["antardasha"]]
                row.update({"dominant_period": f'{lead["mahadasha"]} / {lead["antardasha"]}',
                            "evidence": f'The longest Dasha segment in this interval is {lead["mahadasha"]} Mahadasha / {lead["antardasha"]} Antardasha. {lead["mahadasha"]} is natal {lord["sign"]}, house {lord["house"]}.',
                            "traditional_theme": f'{profile["themes"].capitalize()}, with {sub_profile["themes"]} as a subperiod emphasis. Natal house focus: {HOUSE_TOPICS[lord["house"] - 1]}.',
                            "constructive_focus": profile["constructive_focus"], "watchpoint": sub_profile["watchpoint"]})
            timeline.append(row)
        events = []
        for previous, after in zip(intervals, intervals[1:]):
            if max(history_start, birth) <= after["start"] < outlook_end:
                relative = (after["sign"] - moon_sign) % 12
                old_relative = (previous["sign"] - moon_sign) % 12
                phases = {11: "Rising", 0: "Peak", 1: "Setting"}
                label = f'Saturn enters {SIGNS[after["sign"]]}'
                if after.get("entry_motion") == "Retrograde":
                    label += " (retrograde return)"
                if relative in phases:
                    label += f' - Sade Sati {phases[relative].lower()} phase'
                elif old_relative in phases:
                    label += " - exits the Sade Sati band"
                events.append({"at": after["start"], "kind": "Saturn transit", "title": label})
        for md in dasha["periods"]:
            for ad in md.get("subperiods", []):
                at = datetime.fromisoformat(ad["start"])
                if max(history_start, birth) <= at < outlook_end:
                    events.append({"at": at, "kind": "Dasha transition", "title": f'{md["lord"]} / {ad["lord"]} begins'})
        events.sort(key=lambda e: e["at"])
        remedy_names = [p["lord"] for p in current[:2]]
        if saturn["active"] or saturn["dhaiya_active"]:
            remedy_names.append("Saturn")
        if patterns["manglik"]["anchors"][0]["matched"]:
            remedy_names.append("Mars")
        if patterns["kala_sarpa"]["status"] == "Pattern detected":
            remedy_names.extend(("Rahu", "Ketu"))
        remedies = [{"planet": name, "practice": profile_map[name]["optional_practice"]} for name in dict.fromkeys(remedy_names)]
        return {"version": 1, "reference": reference, "timezone": natal["timezone"],
                "birth": natal["utc"], "ayanamsa": natal["ayanamsa"], "nodes": natal["nodes"],
                "report_start": history_start, "report_end": outlook_end, "year_days": dasha["year_days"],
                "current_dasha": [{"lord": p["lord"], "start": p["visible_start"], "end": p["visible_end"]} for p in current],
                "sade_sati": saturn, "patterns": patterns, "planets": profiles,
                "timeline": timeline, "events": events, "remedies": remedies, "sources": SOURCES,
                "interpretation_note": "Traditional astrology is not a scientifically established way to predict events. Review periods are reflection prompts, not claims about what happened. Outlooks describe themes, not guaranteed outcomes.",
                "remedy_note": "Practices are optional cultural or reflective activities, not proven cures or ways to change planetary motion. No gemstone purchase, paid ritual or harmful practice is required."}
