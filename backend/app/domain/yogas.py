"""Seven explicitly limited natal D1 positional yoga checks, not strength scores."""
from app.domain.vedic import SIGNS

SOURCE = "https://studylib.net/doc/27576134/basic-vedic-astrology-pvr-narsimha-rao"
LIMIT = "Positional conditions only. Combustion, aspects, cancellations, full strength and Dasha activation are not assessed. Benefits are traditional associations, not promised outcomes."


def yoga_checks(planets: list[dict], ascendant: float) -> list[dict]:
    by_name = {p["name"]: p for p in planets}
    sign = lambda name: int(by_name[name]["longitude"] % 360 / 30)
    asc = int(ascendant % 360 / 30)
    house = lambda name: (sign(name) - asc) % 12 + 1

    def result(key, name, names, conditions, benefit, relative_house=None, qualifying_signs=()):
        matched = all(c["matched"] for c in conditions)
        return {"id": key, "name": name, "matched": matched,
                "conditions": conditions,
                "placements": [{"planet": p, "sign": SIGNS[sign(p)],
                                "degrees": by_name[p]["longitude"] % 30,
                                "house": house(p)} for p in names],
                "jupiter_house_from_moon": relative_house,
                "qualifying_signs": [SIGNS[s] for s in qualifying_signs],
                "benefit": benefit if matched else None,
                "limitation": LIMIT, "source": SOURCE}

    relative = (sign("Jupiter") - sign("Moon")) % 12 + 1
    checks = [result("gaja_kesari", "Gaja Kesari (basic Moon-Jupiter condition)", ["Moon", "Jupiter"],
                     [{"label": "Jupiter is in house 1, 4, 7 or 10 from the Moon", "matched": relative in (1, 4, 7, 10)}],
                     "Traditionally associated with learning, perspective and thoughtful guidance.", relative),
              result("budha_aditya", "Budha Aditya (same-sign condition)", ["Sun", "Mercury"],
                     [{"label": "Sun and Mercury occupy the same sign", "matched": sign("Sun") == sign("Mercury")}],
                     "Traditionally associated with clear expression, analytical learning and practical skill.")]
    # Own or exaltation signs, zero based; kendras are from natal lagna only.
    for key, name, planet, signs, benefit in (
        ("ruchaka", "Ruchaka", "Mars", (0, 7, 9), "Traditionally associated with courage, initiative and disciplined leadership."),
        ("bhadra", "Bhadra", "Mercury", (2, 5), "Traditionally associated with reasoning, communication and organisation."),
        ("hamsa", "Hamsa", "Jupiter", (3, 8, 11), "Traditionally associated with learning, ethical reflection and mentoring."),
        ("malavya", "Malavya", "Venus", (1, 6, 11), "Traditionally associated with creativity, cooperation and appreciation of beauty."),
        ("shasha", "Shasha", "Saturn", (6, 9, 10), "Traditionally associated with patience, responsibility and sustained organisation."),
    ):
        checks.append(result(key, name, [planet], [
            {"label": "Planet occupies an own or exaltation sign", "matched": sign(planet) in signs},
            {"label": "Planet is in house 1, 4, 7 or 10 from the ascendant", "matched": house(planet) in (1, 4, 7, 10)}], benefit, qualifying_signs=signs))
    return checks
