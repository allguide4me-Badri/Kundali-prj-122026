"""Moon-nakshatra Vimshottari periods on a fixed 365.25-day year."""
from datetime import datetime, timedelta, timezone
import math

from app.domain.vedic import NAKSHATRAS

LORDS = ("Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury")
YEARS = (7, 20, 6, 10, 7, 18, 16, 19, 17)
YEAR_DAYS = 365.25


def vimshottari(birth: datetime, moon_longitude: float) -> dict:
    if birth.tzinfo is None or birth.utcoffset() is None:
        raise ValueError("Birth instant must include a timezone")
    if not math.isfinite(moon_longitude):
        raise ValueError("Moon longitude must be finite")
    birth = birth.astimezone(timezone.utc)
    scaled = (moon_longitude % 360) * 3 / 40
    nakshatra = int(scaled)
    elapsed_fraction = scaled - nakshatra
    first = nakshatra % 9
    full_span = timedelta(days=YEARS[first] * YEAR_DAYS)
    origin = birth - full_span * elapsed_fraction
    horizon = birth + timedelta(days=120 * YEAR_DAYS)

    def period(lord_index: int, start: datetime, end: datetime, depth: int) -> dict | None:
        if end <= birth or start >= horizon:
            return None
        result = {"lord": LORDS[lord_index], "start": start.isoformat(), "end": end.isoformat(),
                  "visible_start": max(start, birth).isoformat(),
                  "visible_end": min(end, horizon).isoformat()}
        if depth:
            children = []
            cursor = start
            cumulative = 0
            for offset in range(9):
                child_index = (lord_index + offset) % 9
                cumulative += YEARS[child_index]
                # Anchor boundaries to the parent, rather than accumulating rounding.
                stop = end if offset == 8 else start + (end - start) * (cumulative / 120)
                child = period(child_index, cursor, stop, depth - 1)
                if child:
                    children.append(child)
                cursor = stop
            result["subperiods"] = children
        return result

    periods = []
    cursor = origin
    # The partial first plus a repeated starting lord cover 120 years after birth.
    for offset in range(10):
        index = (first + offset) % 9
        stop = cursor + timedelta(days=YEARS[index] * YEAR_DAYS)
        item = period(index, cursor, stop, 2)
        if item:
            periods.append(item)
        cursor = stop
    return {"system": "Vimshottari", "year_days": YEAR_DAYS,
            "basis": "natal_sidereal_moon_nakshatra", "birth": birth.isoformat(),
            "moon_longitude": moon_longitude % 360,
            "birth_nakshatra": NAKSHATRAS[nakshatra],
            "birth_lord": LORDS[first], "elapsed_fraction": elapsed_fraction,
            "balance_years": YEARS[first] * (1 - elapsed_fraction),
            "balance_days": (datetime.fromisoformat(periods[0]["end"]) - birth).total_seconds() / 86400,
            "coverage_start": birth.isoformat(), "coverage_end": horizon.isoformat(),
            "periods": periods}
