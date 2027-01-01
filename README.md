# Grahaved · grahaved.com

Vedic wisdom. A clearer view of your sky.

**Open-source licence:** this application's original code is released under
[GNU AGPL version 3 only](LICENSE), adopted on 1 January 2027. The project now
uses the existing Swiss Ephemeris engine through its AGPL route. This replaces
the earlier proprietary-source migration plan; the Skyfield experiment remains
inactive. See [source availability and release instructions](docs/AGPL_RELEASE.md)
and [third-party notices](THIRD_PARTY_NOTICES.md). No paid Swiss professional
licence or API subscription is selected by this route.

The application is branded for **grahaved.com**. See [brand assets and usage](docs/branding.md) for the logo, favicon, palette and social preview. Domain deployment is separate from the local application setup below.

## Render free testing

The [Render Blueprint](render.yaml) configures the Next.js frontend and Python API on **Free** instances with a shared testing environment group. See [deployment instructions and free-plan limits](docs/render-deployment.md). No paid services or database are configured.

[Deploy to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fallguide4me-Badri%2FKundali-prj-122026) only after verifying the AGPL source offer for the exact release as described below. This change does not deploy or merge into main.

Working Phases 1 and 2 of the requested Vedic astrology application, on Python 3.11, with an integrated Next.js / React / TypeScript dashboard. The remaining features are tracked in [the roadmap](docs/architecture.md). No placeholder endpoints return invented calculations.

## Run the dashboard

With the Python API running on port 8000, open another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Node.js 20.9+ is required; this project was built with Node 22.17.0. For a production build run `npm run build` followed by `npm run start`. Run `npm run typecheck` for TypeScript validation.

The dashboard includes editable birth details, timezone/DST options, ayanamsa and node selection, interactive North/South Indian D1 charts, a planetary table, current sky calculation, core Hindi labels, and browser Print / Save PDF. It initially calculates an explicitly labeled example for 1990-01-01 at noon in New Delhi; replace the details to generate your chart. Planet names and detailed calculation labels currently remain English. Print / Save PDF opens the browser print dialog, rather than generating a separate server-side report.

The browser posts to the same-origin Next.js `/api/positions` route, which forwards requests to FastAPI. No CORS configuration is needed. To change the backend address, copy `frontend/.env.example` to `frontend/.env.local`, set `BACKEND_URL`, and restart Next.js. Birth details remain in browser memory and calculation requests; no database storage is implemented.

Verified: production frontend build, TypeScript checks, HTTP page rendering, and an end-to-end calculation through the Next.js proxy to Swiss Ephemeris. Browser automation was unavailable in the implementation session, so visual and click-through verification remains pending.

## Run on Windows

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.lock.txt
.\.venv\Scripts\python -m pytest -q
.\.venv\Scripts\python -m uvicorn app.main:app --app-dir backend --reload
```

For other Python 3.11 platforms use `python -m pip install -e ".[test]"` (or the lock file) and `python -m uvicorn app.main:app --app-dir backend`. Visit http://localhost:8000/docs for Swagger, or `/redoc`. The lock file records the Windows verification environment; dependency wheels must also be available on the target platform.

```powershell
$body = @{
  local_datetime = '1990-01-01T12:00:00'
  timezone = 'Asia/Kolkata'
  latitude = 28.6139
  longitude = 77.209
  ayanamsa = 'lahiri'
  nodes = 'mean'
} | ConvertTo-Json
Invoke-RestMethod http://localhost:8000/api/v1/planets/positions -Method Post -ContentType 'application/json' -Body $body
```

Implemented endpoints: `GET /api/v1/health` and `POST /api/v1/planets/positions`. The country/place picker fills coordinates and the IANA time zone from the bundled GeoNames snapshot; explicit manual entry remains available. Place-search endpoints are `GET /api/v1/places/countries` and `GET /api/v1/places/search?country=IN&q=New%20Delhi`. Errors use `{ "error": { "code": "...", "message": "..." } }` with HTTP 422 for invalid input and 503 for unavailable calculation backends.

## Calculation contract

The response includes UTC and local timestamps, UT1 Julian day, ayanamsa, sidereal ascendant, engine version, and nine grahas. Each graha includes absolute longitude, rounded DMS, sign, degrees within sign, nakshatra, pada, whole-sign house, daily longitudinal speed, motion, and traditional sign-level dignity. See [calculation rules and validation](docs/calculations.md).

## Licensing

`pyswisseph3` 3.2.1 uses Swiss Ephemeris 3.02.00 and supports Python 3.9+. The official binding documents built-in planetary data for 1200–2400 and Windows/Linux/macOS wheels: https://www.astro.com/swisseph/doc/pyswisseph3.htm and https://pypi.org/project/pyswisseph3/.

Swiss Ephemeris uses dual AGPL / professional licensing. **This project selects the AGPL route.** Original application code is licensed under AGPL-3.0-only; third-party licences are preserved separately. The website offers source through `/source`; the API exposes `/api/v1/source` and an `X-Source-Code` response header. A release build creates an archive of its exact Git commit and serves the verified, unmodified `pyswisseph3` source distribution containing the binding and engine source. Operators must keep these source downloads available for the version users interact with. This is an open-source release, not a private-source deployment or a professional-licence purchase. See [AGPL release instructions](docs/AGPL_RELEASE.md) and the [official Swiss terms](https://www.astro.com/swisseph/swephinfo_e.htm).

PyJHora 5.0 declares AGPL-3.0-or-later and Python >=3.8 (https://github.com/naturalstupid/PyJHora/blob/main/pyproject.toml). It is deliberately not installed in these phases: the small traditional labeling layer is independent, and PyJHora's runtime/dependency compatibility has not yet been verified. Review that separately before selecting it for later dasha/yoga engines.

Astronomical coordinates are numerical calculations; astrological dignities and interpretations are traditional conventions, not scientifically established predictions.

## Divisional charts D1-D12

The dashboard chart selector supports Rashi, Hora, Drekkana, Chaturthamsa, Panchamsa, Shashthamsa, Saptamsa, Ashtamsa, Navamsa, Dasamsa, Rudramsa and Dwadasamsa in both North and South Indian layouts. The chart and placement table use the selected division, including its own ascendant and whole-sign houses. Summary cards, motion and nakshatra remain explicitly natal. The positions API adds a `charts` array for all twelve divisions. See [the documented calculation conventions](docs/calculations.md#d1-through-d12-divisional-charts), including the selected D5/D6/D8 variants and sensitivity to precise birth time.

## Dasha details

The dashboard Dasha section shows Moon-based Vimshottari: birth balance, Mahadasha, Antardasha and Pratyantardasha across 120 years after birth. Expand periods for details and choose a UTC date/time to find its active lords. Period dates display in the calculated birth timezone. The explicit year convention is 365.25 days; see [Dasha calculation rules](docs/calculations.md#vimshottari-dasha). Generate a chart with your own birth details to see your timeline; the initial chart is an example.

## Personal insights

After generating a birth chart, open **Personal insights**, select a reference date and Manglik house convention, then choose **Generate personal insights**. The report includes five past and three future anniversary intervals, dated Dasha evidence, Sade Sati phases with retrograde interruptions, Manglik/Kala Sarpa positional checks, a basic supportive Moon-Jupiter pattern, and all nine planets' nakshatras, natural classifications and optional reflective practices. Copy a summary or print the visible report. These are traditional interpretations and limited named checks, not verified past events, guaranteed predictions, comprehensive dosha detection or medical/financial advice. See [the complete report conventions](docs/calculations.md#personal-insights-sade-sati-and-limited-pattern-checks).

## Hindi and English

The language control applies to navigation, forms, chart labels, all nine planets and 27 nakshatras, Dasha periods, calculated planet details and personal insights. Hindi includes localized report narratives, optional practices, dates, numerals, validation messages, source labels and copied summaries. The preference is remembered in this browser. Switching languages keeps the existing chart and generated report; it does not rerun calculations. Names and locations entered by the user, input values, technical identifiers and external URLs are preserved. Browser-owned date-picker controls follow the browser/platform language; application labels and displayed report dates use the chosen language. Print uses the selected application language.


## Country and birthplace selection

Choose a country/territory, type a city or town, then select the correct result and region. Latitude, longitude and IANA time zone update together. Editing the place or changing country clears previous automatic values; the chart cannot be generated until a result is selected or manual coordinates are complete. Automatic coordinates are read-only until **Enter coordinates manually** is selected. Coordinates are representative city/town points, not verified street/hospital locations.

The bundled [GeoNames](https://www.geonames.org/) `cities500` snapshot contains more than 238,000 populated places and selected administrative seats, with alternate names for searching. Small unlisted villages may need manual coordinates. Data are provided under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with source/changes/limits in `backend/app/data/places/LICENSE.txt` and `metadata.json`. No external geocoding API is called during searches. Refresh the data explicitly with `.venv/Scripts/python -u scripts/build_places.py`; downloads are cached under `.local-logs/geonames-source`, and the builder updates backend country files and frontend default/country catalogs together.

## Daily Panchang

Open `/daily` from the dashboard's Daily Panchang link. Choose a place, local date and planetary snapshot time for local sunrise/sunset, Rahu Kalam, weekday, tithi, nakshatra, Nitya Yoga, karana and nine-planet state. Panchang values are at sunrise when available; next-change times carry the local date/offset. Planetary positions use the selected snapshot time. Hindi and English are supported. See [daily conventions and limits](docs/calculations.md#daily-panchang-page).

## Learning and contact

`/learn` is the bilingual **Learn Vedic Astrology** guide. Its six submenu lessons cover kundali basics, the twelve houses, ownership/exaltation/debilitation, natural/temporary/compound friendship, trines and other house groups, and a reading workflow. The house explorer is an explicitly labelled example: changing its ascendant rotates the signs and lords rather than treating a house as permanently assigned to a planet. Significator examples are distinct from actual occupants and lords. The diagrams show counting relationships, not birth-chart measurements or strength scores. Reference tables follow the stated common classical-planet convention; node ownership and friendship are left unassigned where traditions differ. Educational rules do not imply those rules have all been implemented in the personal report.

`/contact` provides the user-supplied email address, `grahaved.com@gmail.com`, as a mailto link. It does not send messages or submit user data from the site. Shared learning/contact navigation appears on the chart dashboard and the daily page, including mobile layouts.

## Google visibility and optional analytics

Canonical metadata, `/sitemap.xml`, `/robots.txt` and website structured data use `https://grahaved.com`. Each public page keeps its own title and description, including after changing language. GA4 is disabled until a real `NEXT_PUBLIC_GA_MEASUREMENT_ID` is supplied and the visitor opts in. Search Console HTML-tag verification supports `GOOGLE_SITE_VERIFICATION`. See [Google setup and activation](docs/google-setup.md) for the Google-account steps, Render variables and validation.
