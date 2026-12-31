"""Build a compact, per-country GeoNames place snapshot (CC BY 4.0)."""
import gzip
import io
import json
import re
import urllib.error
import urllib.request
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from email.utils import formatdate
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".local-logs" / "geonames-source"
OUTPUT = ROOT / "backend" / "app" / "data" / "places"
BASE = "https://download.geonames.org/export/dump/"
FILES = ("cities500.zip", "countryInfo.txt", "admin1CodesASCII.txt", "admin2Codes.txt", "readme.txt")


def fetch(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    headers = {"User-Agent": "Grahaved-place-data-builder/1.0"}
    if path.exists():
        headers["If-Modified-Since"] = formatdate(path.stat().st_mtime, usegmt=True)
    try:
        with urllib.request.urlopen(urllib.request.Request(BASE + name, headers=headers), timeout=120) as response:
            content = response.read(150_000_000)
            if len(content) >= 150_000_000:
                raise RuntimeError("Place download exceeded expected size")
            path.write_bytes(content)
            print(f"Downloaded {name}: {len(content):,} bytes", flush=True)
    except urllib.error.HTTPError as exc:
        if exc.code != 304 or not path.exists():
            raise
        print(f"Unchanged source: {name}", flush=True)
    return path.read_bytes()


def rows(content):
    return [line.split("\t") for line in content.decode("utf-8-sig").splitlines() if line and not line.startswith("#")]


def main():
    sources = {name: fetch(name) for name in FILES}
    countries = {r[0]: {"code": r[0], "name": r[4]} for r in rows(sources["countryInfo.txt"]) if len(r) > 4 and re.fullmatch("[A-Z]{2}", r[0])}
    admin1 = {r[0]: r[1] for r in rows(sources["admin1CodesASCII.txt"]) if len(r) >= 2}
    admin2 = {r[0]: r[1] for r in rows(sources["admin2Codes.txt"]) if len(r) >= 2}
    grouped = defaultdict(list)
    skipped = 0
    default = None
    with zipfile.ZipFile(io.BytesIO(sources["cities500.zip"])) as archive:
        with archive.open("cities500.txt") as stream:
            for line in io.TextIOWrapper(stream, encoding="utf-8"):
                r = line.rstrip("\n").split("\t")
                if len(r) < 19 or r[8] not in countries or not r[17]:
                    skipped += 1
                    continue
                try:
                    lat, lon = float(r[4]), float(r[5])
                    ZoneInfo(r[17])
                    if not -90 < lat < 90 or not -180 <= lon <= 180:
                        raise ValueError("Invalid coordinates")
                except (ValueError, ZoneInfoNotFoundError):
                    skipped += 1
                    continue
                aliases = list(dict.fromkeys([r[1], r[2], *r[3].split(",")]))
                aliases = [name for name in aliases if name]
                hindi = next((name for name in aliases if any("\u0900" <= c <= "\u097f" for c in name)), None)
                region = admin1.get(r[8] + "." + r[10], "")
                district = admin2.get(r[8] + "." + r[10] + "." + r[11], "")
                item = {"id": int(r[0]), "name": r[1], "name_hi": hindi,
                        "latitude": lat, "longitude": lon, "timezone": r[17],
                        "region": region, "district": district, "population": int(r[14] or 0),
                        "aliases": aliases}
                grouped[r[8]].append(item)
                if item["id"] == 1261481:
                    default = {**{key: value for key, value in item.items() if key not in ("aliases", "population")}, "country_code": r[8], "country": countries[r[8]]["name"]}
    if default is None:
        raise RuntimeError("Verified default New Delhi record not present")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for code, places in grouped.items():
        places.sort(key=lambda p: (-p["population"], p["name"], p["id"]))
        raw = json.dumps(places, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (OUTPUT / f"{code}.json.gz").write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    catalog = [{**country, "places": len(grouped[code])} for code, country in countries.items()]
    (OUTPUT / "countries.json").write_text(json.dumps(sorted(catalog, key=lambda c: c["name"]), ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "frontend" / "lib" / "countries.json").write_text(json.dumps(sorted(catalog, key=lambda c: c["name"]), ensure_ascii=False, indent=2), encoding="utf-8")
    metadata = {"provider": "GeoNames", "source": BASE, "dataset": "cities500", "built_at": datetime.now(timezone.utc).isoformat(),
                "license": "CC BY 4.0", "license_url": "https://creativecommons.org/licenses/by/4.0/", "places": sum(map(len, grouped.values())),
                "countries_with_places": sum(bool(places) for places in grouped.values()), "skipped_invalid_records": skipped,
                "coverage": "Cities/towns above 500 population and selected administrative seats. City-center points, not street or hospital coordinates."}
    (OUTPUT / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUTPUT / "LICENSE.txt").write_text("GeoNames geographical data - https://www.geonames.org/\nCreative Commons Attribution 4.0 - https://creativecommons.org/licenses/by/4.0/\nModified for Grahaved: selected city records and fields, grouped by country and compressed; original alternate names retained for search.\nData provided as is, without warranty of accuracy, timeliness or completeness.\nSource files: " + ", ".join(FILES) + "\n\n" + sources["readme.txt"].decode("utf-8"), encoding="utf-8")
    (ROOT / "frontend" / "lib" / "default-place.json").write_text(json.dumps(default, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(metadata, ensure_ascii=False), flush=True)
    print("Default:", json.dumps(default, ensure_ascii=True), flush=True)
    print("Total packaged bytes:", sum(p.stat().st_size for p in OUTPUT.iterdir()), flush=True)


if __name__ == "__main__":
    main()
