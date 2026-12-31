"""Saturn sign events with station splitting and explicit Sade Sati windows."""
from datetime import datetime, timedelta
from typing import Callable

PositionAt = Callable[[datetime], tuple[float, float]]
TOLERANCE = timedelta(seconds=30)


def scan_saturn(position_at: PositionAt, start: datetime, end: datetime) -> list[dict]:
    if start >= end or start.tzinfo is None or end.tzinfo is None:
        raise ValueError("Transit search requires an ordered, timezone-aware interval")
    cache = {}
    def position(t):
        if t not in cache:
            cache[t] = position_at(t)
        return cache[t]
    def sign(t):
        return int(position(t)[0] % 360 / 30)
    def station(left, right):
        forward = position(left)[1] >= 0
        while right - left > timedelta(seconds=1):
            mid = left + (right - left) / 2
            if (position(mid)[1] >= 0) == forward:
                left = mid
            else:
                right = mid
        return left + (right - left) / 2
    boundaries = []
    cursor = start
    while cursor < end:
        stop = min(cursor + timedelta(days=7), end)
        cuts = [cursor]
        if (position(cursor)[1] >= 0) != (position(stop)[1] >= 0):
            cuts.append(station(cursor, stop))
        cuts.append(stop)
        for left, right in zip(cuts, cuts[1:]):
            old_sign, new_sign = sign(left), sign(right)
            if old_sign == new_sign:
                continue
            if (new_sign - old_sign) % 12 not in (1, 11):
                raise RuntimeError("Unexpected Saturn displacement during transit search")
            lo, hi = left, right
            while hi - lo > TOLERANCE:
                mid = lo + (hi - lo) / 2
                if sign(mid) == old_sign:
                    lo = mid
                else:
                    hi = mid
            boundaries.append((hi, new_sign))
        cursor = stop
    intervals = []
    cursor, current_sign = start, sign(start)
    for instant, next_sign in boundaries:
        if instant > cursor:
            intervals.append({"start": cursor, "end": instant, "sign": current_sign, "entry_motion": "Retrograde" if position(cursor)[1] < 0 else "Direct"})
        cursor, current_sign = instant, next_sign
    intervals.append({"start": cursor, "end": end, "sign": current_sign, "entry_motion": "Retrograde" if position(cursor)[1] < 0 else "Direct"})
    return intervals


def sade_sati(intervals: list[dict], moon_sign: int, as_of: datetime) -> dict:
    phases = {11: "Rising", 0: "Peak", 1: "Setting"}
    active_windows = []
    for interval in intervals:
        relative = (interval["sign"] - moon_sign) % 12
        if relative in phases:
            active_windows.append({**interval, "phase": phases[relative], "house_from_moon": relative + 1})
    cycles = []
    for window in active_windows:
        if not cycles or window["start"] - cycles[-1]["end"] > timedelta(days=365):
            cycles.append({"start": window["start"], "end": window["end"], "windows": [window]})
        else:
            cycles[-1]["end"] = window["end"]
            cycles[-1]["windows"].append(window)
    for cycle in cycles:
        cycle["start_complete"] = cycle["start"] > intervals[0]["start"]
        cycle["end_complete"] = cycle["end"] < intervals[-1]["end"]
    now = next((p for p in active_windows if p["start"] <= as_of < p["end"]), None)
    transit = next(p for p in intervals if p["start"] <= as_of < p["end"])
    current_or_next = next((c for c in cycles if c["end"] > as_of), None)
    upcoming = next((p for p in active_windows if p["start"] > as_of), None)
    house = (transit["sign"] - moon_sign) % 12 + 1
    return {"active": now is not None, "phase": now["phase"] if now else None,
            "saturn_sign_number": transit["sign"] + 1, "house_from_moon": house,
            "dhaiya_active": house in (4, 8), "current_or_next_cycle": current_or_next,
            "next_active_window": upcoming, "cycles": cycles,
            "search_start": intervals[0]["start"], "search_end": intervals[-1]["end"],
            "boundary_tolerance_seconds": 30,
            "method": "Sidereal Saturn in the twelfth, first and second whole signs from the natal Moon. Retrograde exits and re-entries are separate windows; gaps shorter than one year belong to the same broad cycle."}
