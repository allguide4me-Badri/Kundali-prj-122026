"""Five angular Panchang elements and daytime-eighth Rahu Kalam."""
from datetime import timedelta
from math import floor
from app.domain.vedic import NAKSHATRAS

TITHIS = ("Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi")
YOGAS = ("Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti")
KARANAS = ("Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti")
WEEKDAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
RAHU_PARTS = (2, 7, 5, 6, 4, 3, 8)  # Monday first; one-based eighths.


def elements(sun: float, moon: float) -> dict:
    sun, moon = sun % 360, moon % 360
    phase = (moon - sun) % 360
    tithi = min(29, floor(phase / 12))
    karana = min(59, floor(phase / 6))
    karana_name = "Kimstughna" if karana == 0 else ("Shakuni", "Chatushpada", "Naga")[karana - 57] if karana >= 57 else KARANAS[(karana - 1) % 7]
    nak = min(26, floor(moon * 3 / 40))
    yoga = min(26, floor(((sun + moon) % 360) * 3 / 40))
    return {"tithi": {"number": tithi + 1, "name": "Purnima" if tithi == 14 else "Amavasya" if tithi == 29 else TITHIS[tithi % 15], "paksha": "Shukla Paksha" if tithi < 15 else "Krishna Paksha"},
            "nakshatra": {"number": nak + 1, "name": NAKSHATRAS[nak]},
            "yoga": {"number": yoga + 1, "name": YOGAS[yoga]},
            "karana": {"number": karana + 1, "name": karana_name}}


def rahu_kalam(sunrise, sunset, weekday: int):
    if sunrise is None or sunset is None or sunset <= sunrise:
        return None
    part = RAHU_PARTS[weekday]
    eighth = (sunset - sunrise) / 8
    return {"start": sunrise + eighth * (part - 1), "end": sunrise + eighth * part, "part": part}


def next_change(instant, angle_at, width: float):
    """Monotonic Sun/Moon angular boundary; hourly bracket, <1s bisection."""
    start_angle = angle_at(instant) % 360
    distance = width - start_angle % width
    def progress(at):
        return (angle_at(at) - start_angle) % 360
    lo = instant
    for hour in range(1, 49):
        hi = instant + timedelta(hours=hour)
        if progress(hi) >= distance:
            while (hi - lo).total_seconds() > 0.5:
                mid = lo + (hi - lo) / 2
                if progress(mid) >= distance:
                    hi = mid
                else:
                    lo = mid
            return hi
        lo = hi
    raise RuntimeError("Panchang boundary was not found in the search window")
