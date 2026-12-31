"""Explicit D1-D12 sign mappings; see docs/calculations.md."""
import math
from app.domain.vedic import SIGNS, labels

NAMES = ("Rashi", "Hora", "Drekkana", "Chaturthamsa", "Panchamsa", "Shashthamsa", "Saptamsa", "Ashtamsa", "Navamsa", "Dasamsa", "Rudramsa", "Dwadasamsa")
METHODS = (
    "Sidereal Rashi", "Classical Sun/Moon Hora (Leo/Cancer)",
    "Parashari: same, fifth, ninth", "Same, fourth, seventh, tenth",
    "Equal-part Panchamsa: odd Aries/Aquarius/Sagittarius/Gemini/Libra; even Taurus/Virgo/Pisces/Capricorn/Scorpio",
    "Odd signs from Aries; even signs from Libra",
    "Odd signs from themselves; even signs from seventh",
    "Movable from Aries; fixed from Sagittarius; dual from Leo",
    "Movable from themselves; fixed from ninth; dual from fifth",
    "Odd signs from themselves; even signs from ninth",
    "Rudramsa: mirror natal sign from Aries, then count forward",
    "Dwadasamsa: count forward from the natal sign",
)


def divisional_longitude(longitude: float, division: int) -> float:
    if type(division) is not int or not 1 <= division <= 12:
        raise ValueError("Division must be an integer from 1 through 12")
    if not math.isfinite(longitude):
        raise ValueError("Longitude must be finite")
    lon = longitude % 360
    sign = int(lon / 30)
    # Scale before division to preserve exact rational subdivision edges.
    scaled = (lon - sign * 30) * division / 30
    # Eleven-part boundaries are recurring fractions in binary floating point.
    # Recognize the represented boundary itself without snapping nearby inputs.
    nearest = round(scaled)
    if lon == sign * 30 + nearest * 30 / division:
        scaled = float(nearest)
    part = min(int(scaled), division - 1)
    degree = min((scaled - part) * 30, math.nextafter(30.0, 0.0))
    odd = sign % 2 == 0  # Aries is sign 1.
    if division == 1:
        return lon
    if division == 2:
        target = (4, 3)[part] if odd else (3, 4)[part]
    elif division == 3:
        target = sign + part * 4
    elif division == 4:
        target = sign + part * 3
    elif division == 5:
        target = ((0, 10, 8, 2, 6) if odd else (1, 5, 11, 9, 7))[part]
    elif division == 6:
        target = (0 if odd else 6) + part
    elif division == 7:
        target = sign + (0 if odd else 6) + part
    elif division == 8:
        target = (0, 8, 4)[sign % 3] + part
    elif division == 9:
        target = sign + (0, 8, 4)[sign % 3] + part
    elif division == 10:
        target = sign + (0 if odd else 8) + part
    elif division == 11:
        target = -sign + part
    else:  # D12
        target = sign + part
    base = (target % 12) * 30
    return min(base + degree, math.nextafter(base + 30, base))


def divisional_charts(sky) -> list[dict]:
    charts = []
    for division in range(1, 13):
        asc = divisional_longitude(sky.ascendant, division)
        planets = []
        for p in sky.positions:
            lon = divisional_longitude(p.longitude, division)
            placement = labels(p.name, lon, asc)
            planets.append({"name": p.name, "longitude": lon,
                            **{key: placement[key] for key in ("sign", "sign_number", "degrees_in_sign", "house", "dignity")}})
        charts.append({"division": division, "name": NAMES[division - 1],
                       "method": METHODS[division - 1], "ascendant_longitude": asc,
                       "ascendant_sign": SIGNS[int(asc / 30)],
                       "house_system": "whole_sign", "planets": planets})
    return charts
