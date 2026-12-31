"""Transparent traditional chart patterns and reflective planetary themes."""
from app.domain.dasha import LORDS
from app.domain.yogas import yoga_checks

# Original concise interpretations; these are not event predictions.
PROFILES = {
    "Sun": ("Natural malefic (traditionally challenging)", "identity, responsibility and leadership", "Take ownership of a manageable project and communicate your intentions clearly.", "Notice pride, rigid expectations and the need for recognition.", "Offer time to a community project; optional quiet reflection at sunrise."),
    "Moon": ("Phase-dependent", "emotional rhythms, belonging and care", "Make room for supportive relationships and a steady daily routine.", "Notice changing moods before making commitments.", "Keep a reflection journal; optional prayer or a few quiet minutes on Mondays."),
    "Mars": ("Natural malefic (traditionally challenging)", "initiative, courage and conflict", "Direct your energy toward a clear task with realistic boundaries.", "Pause before arguments and avoid acting only from urgency.", "Practise patient communication and volunteer for practical service; optional Tuesday reflection."),
    "Mercury": ("Conditional benefic; associations are not scored", "learning, speech and problem-solving", "Build a skill, write down your plans and check important details.", "Notice distraction, over-analysis and unclear communication.", "Help someone learn a skill; optional Wednesday reflection."),
    "Jupiter": ("Natural benefic (traditionally supportive)", "learning, mentoring and perspective", "Seek thoughtful guidance and share knowledge generously.", "Check assumptions rather than relying on optimism alone.", "Support education within your means; optional Thursday reflection."),
    "Venus": ("Natural benefic (traditionally supportive)", "relationships, creativity and values", "Invest attention in cooperation, creative work and appreciation.", "Notice people-pleasing and promises made to preserve harmony.", "Make time for art or a kind conversation; optional Friday reflection."),
    "Saturn": ("Natural malefic (traditionally challenging)", "discipline, patience and sustained effort", "Choose small consistent steps and keep realistic commitments.", "Notice discouragement, isolation and judging progress too quickly.", "Offer respectful service to older people or community workers; optional Saturday reflection."),
    "Rahu": ("Natural malefic (traditionally challenging)", "ambition, novelty and unfamiliar situations", "Explore a new skill while checking facts and keeping boundaries.", "Notice fixation, comparison and exaggerated expectations.", "Reduce comparison-driven screen time and practise grounded reflection; optional prayer of your choice."),
    "Ketu": ("Natural malefic (traditionally challenging)", "detachment, inward focus and simplification", "Simplify a commitment and leave space for reflective practice.", "Notice withdrawal and abandoning useful routines too quickly.", "Declutter or offer practical help; optional meditation or prayer of your choice."),
}
HOUSE_TOPICS = ("identity and approach", "values and communication", "initiative and learning", "home and belonging", "creativity and study", "daily responsibilities", "partnership and cooperation", "change and shared responsibilities", "learning and guiding principles", "work and public responsibilities", "networks and shared goals", "rest and reflection")
SIGN_LORDS = ("Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter")
SOURCES = [
    {"title": "Yoga positional rules: chapters 11.2 and 11.4", "url": "https://studylib.net/doc/27576134/basic-vedic-astrology-pvr-narsimha-rao"},
    {"title": "Manglik rules and school differences", "url": "https://www.drikpanchang.com/jyotisha/mangal-dosha/mangal-dosha-calculator.html?lang=en"},
    {"title": "Kala Sarpa conventions and disagreements", "url": "https://www.drikpanchang.com/jyotisha/kalasarpa-yoga/info/kalasarpa-yoga.html"},
    {"title": "Sade Sati definition", "url": "https://en.wikipedia.org/wiki/Sade_Sati"},
    {"title": "Natural versus functional planetary nature", "url": "https://schoolofastro.com/school/lessons/the-nine-planets-benefics-and-malefics"},
    {"title": "Moon-Jupiter kendra: formation versus strength", "url": "https://schoolofastro.com/school/lessons/analysing-gaja-kesari-yoga-strength-exceptions-and-practical-application"},
]


def planet_profiles(planets: list[dict]) -> list[dict]:
    by_name = {p["name"]: p for p in planets}
    elongation = (by_name["Moon"]["longitude"] - by_name["Sun"]["longitude"]) % 360
    phase = "New Moon boundary" if min(elongation, 360 - elongation) < 1e-7 else "Full Moon boundary" if abs(elongation - 180) < 1e-7 else "Waxing" if elongation < 180 else "Waning"
    result = []
    for p in planets:
        nature, themes, constructive, watch, remedy = PROFILES[p["name"]]
        if p["name"] == "Moon":
            nature = "Natural benefic (waxing-Moon convention)" if phase == "Waxing" else "Natural malefic (waning-Moon convention)" if phase == "Waning" else "Phase-boundary classification not assigned"
        result.append({"name": p["name"], "sign": p["sign"], "house": p["house"],
                       "nakshatra": p["nakshatra"], "pada": p["pada"],
                       "nakshatra_lord": LORDS[int((p["longitude"] % 360) * 3 / 40) % 9],
                       "sign_lord": SIGN_LORDS[p["sign_number"] - 1],
                       "nature": nature, "moon_phase": phase if p["name"] == "Moon" else None,
                       "themes": themes, "house_topic": HOUSE_TOPICS[p["house"] - 1],
                       "evidence": f'{p["name"]} in {p["sign"]}, natal house {p["house"]}; {p["nakshatra"]}, pada {p["pada"]}; {p["motion"]}.',
                       "constructive_focus": constructive, "watchpoint": watch, "optional_practice": remedy})
    return result


def chart_patterns(planets: list[dict], ascendant: float, include_second: bool = True) -> dict:
    by_name = {p["name"]: p for p in planets}
    sign = lambda name: int(by_name[name]["longitude"] % 360 / 30)
    mars_sign = sign("Mars")
    houses = (1, 2, 4, 7, 8, 12) if include_second else (1, 4, 7, 8, 12)
    anchors = []
    for name, anchor in (("Ascendant", int(ascendant % 360 / 30)), ("Moon", sign("Moon")), ("Venus", sign("Venus"))):
        house = (mars_sign - anchor) % 12 + 1
        anchors.append({"reference": name, "mars_house": house, "matched": house in houses})
    manglik = {"name": "Manglik / Kuja dosha", "status": "Pattern detected" if anchors[0]["matched"] else "Not detected from ascendant",
               "matched_houses": list(houses), "anchors": anchors,
               "rule": "Whole-sign Mars houses from the ascendant; Moon and Venus comparisons are shown separately.",
               "limitation": "Cancellation rules and marriage compatibility are not evaluated. A house pattern does not establish relationship outcomes.",
               "practice": PROFILES["Mars"][4]}
    rahu = by_name["Rahu"]["longitude"]
    evidence = []
    for name in ("Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"):
        delta = (by_name[name]["longitude"] - rahu) % 360
        boundary = min(delta, abs(delta - 180), 360 - delta) < 1e-7
        evidence.append({"planet": name, "degrees_from_rahu": delta, "arc": "On node boundary" if boundary else "Rahu to Ketu" if delta < 180 else "Ketu to Rahu"})
    arcs = {e["arc"] for e in evidence if e["arc"] != "On node boundary"}
    boundary = any(e["arc"] == "On node boundary" for e in evidence)
    kala_status = "Not detected" if len(arcs) > 1 else "Boundary-sensitive" if boundary else "Pattern detected"
    kala = {"name": "Kala Sarpa dosha", "status": kala_status, "evidence": evidence,
            "rule": "All seven classical planets strictly inside one 180-degree arc between the selected Rahu and Ketu positions.",
            "limitation": "This later-tradition pattern is disputed. A planet on a node boundary is flagged rather than forced into an arc; cancellations and severity are not scored.",
            "practice": "Use grounding routines and optional prayer or meditation; no ritual is required to make the chart safe."}
    jupiter_house = (sign("Jupiter") - sign("Moon")) % 12 + 1
    yoga = {"name": "Moon-Jupiter kendra (Kesari / basic Gaja Kesari pattern)", "status": "Basic pattern detected" if jupiter_house in (1, 4, 7, 10) else "Not detected",
            "evidence": f"Jupiter is in whole-sign house {jupiter_house} from the Moon.",
            "limitation": "This is the basic positional condition only. Combustion, aspects and full strength conditions are not evaluated.",
            "focus": "Traditionally associated with learning and perspective; use it as a prompt for mentoring and reflection, not a guarantee of success." if jupiter_house in (1, 4, 7, 10) else "The basic positional condition is absent, so this report does not attribute an effect to this yoga."}
    dignity = [{"planet": p["name"], "sign": p["sign"], "status": p["dignity"]} for p in planets if p["dignity"] in ("exalted", "debilitated")]
    return {"manglik": manglik, "kala_sarpa": kala, "supportive_pattern": yoga, "sign_dignities": dignity,
            "yogas": yoga_checks(planets, ascendant),
            "scope": "Limited checks: two doshas, seven positional yoga rules and sign-level dignities. Other yogas and doshas are not assessed; matched positions do not establish strength or outcomes."}
