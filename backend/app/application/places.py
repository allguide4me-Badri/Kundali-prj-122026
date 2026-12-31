"""Local country-filtered GeoNames place lookup; no runtime network calls."""
import gzip
import heapq
import json
import re
import sys
import unicodedata
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data" / "places"


def normalize(value: str) -> str:
    # Fold Latin accents without discarding Devanagari vowel signs.
    value = unicodedata.normalize("NFKD", value).casefold()
    value = "".join(c for c in value if not "\u0300" <= c <= "\u036f")
    return " ".join("".join(c if c.isalnum() or unicodedata.category(c).startswith("M") else " " for c in value).split())


@lru_cache(maxsize=1)
def countries() -> tuple[dict, ...]:
    try:
        return tuple(json.loads((DATA / "countries.json").read_text(encoding="utf-8")))
    except (OSError, ValueError) as exc:
        raise RuntimeError("Place lookup data are unavailable") from exc


@lru_cache(maxsize=1)
def metadata() -> dict:
    try:
        return json.loads((DATA / "metadata.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise RuntimeError("Place lookup data are unavailable") from exc


@lru_cache(maxsize=3)
def country_places(code: str) -> tuple[dict, ...]:
    if not re.fullmatch("[A-Z]{2}", code) or code not in {c["code"] for c in countries()}:
        raise ValueError("Choose a valid country")
    info = next(c for c in countries() if c["code"] == code)
    path = DATA / f"{code}.json.gz"
    if not info["places"]:
        return ()
    try:
        records = json.loads(gzip.decompress(path.read_bytes()))
    except (OSError, ValueError) as exc:
        raise RuntimeError("Place lookup data are unavailable") from exc
    for record in records:
        aliases = record.pop("aliases")
        record["_terms"] = tuple(dict.fromkeys(normalize(alias) for alias in aliases))
        record["_context"] = normalize(" ".join((record["name"], record["region"], record["district"], info["name"])))
        for key in ("region", "district", "timezone"):
            record[key] = sys.intern(record[key])
    return tuple(records)


def search_places(country: str, query: str, limit: int = 10) -> list[dict]:
    code = country.upper().strip()
    needle = normalize(query)
    if not 2 <= len(needle) <= 80:
        raise ValueError("Enter at least two characters for the place search")
    if not 1 <= limit <= 20:
        raise ValueError("Place search limit must be between 1 and 20")
    info = next((c for c in countries() if c["code"] == code), None)
    if info is None:
        raise ValueError("Choose a valid country")
    ranked = []
    for p in country_places(code):
        terms = p["_terms"]
        if needle in terms:
            rank = 0
        elif any(term.startswith(needle) for term in terms):
            rank = 1
        elif any(" " + needle in term for term in terms):
            rank = 2
        elif any(needle in term for term in terms):
            rank = 3
        elif all(token in p["_context"] for token in needle.split()):
            rank = 4
        else:
            continue
        ranked.append((rank, -p["population"], p["name"], p["id"], p))
    matches = heapq.nsmallest(limit, ranked, key=lambda item: item[:4])
    return [{**{key: p[key] for key in ("id", "name", "name_hi", "latitude", "longitude", "timezone", "region", "district")},
             "country_code": code, "country": info["name"]} for *_, p in matches]
