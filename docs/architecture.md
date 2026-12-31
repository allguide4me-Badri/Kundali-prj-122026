# Architecture and incremental delivery

The domain defines immutable astronomical results, enums and an `Ephemeris` protocol. `domain/vedic.py` maps coordinates to traditional labels without depending on Swiss Ephemeris. The application service coordinates timezone conversion, engine execution and output assembly. The infrastructure adapter contains all Swiss Ephemeris calls. The API validates Pydantic input and exposes the application service through FastAPI dependency injection (`get_positions`, overridable in tests).

This is an adapter boundary and an interchangeable engine strategy. Avoid speculative factories until a second engine or strategy needs selection. No database is required for stateless calculations. HTTP schemas remain outside the domain; the request-to-service boundary can be replaced by explicit application commands as more use cases arrive.

Delivered: D1-D12 divisional charts, three-level Vimshottari Dasha, on-demand personal insights with a Saturn/Sade Sati event calendar and limited named chart-pattern checks, plus package structure, installable project, dependency lock, nine-graha engine, Lahiri/Raman/Krishnamurti selection, mean/true nodes, whole-sign houses, traditional position labels, timezone validation, diagnostic HTTP endpoint, calculation endpoint, automated tests and developer setup.

Next stages, after broader ephemeris validation:

1. Transit service: current positions, bracketed ingress/nakshatra/station event searches, natal comparisons, Sade Sati. Specify event search horizons, tolerances and multiple crossings before exposing dates.
2. Birth input use case and divisional chart strategies: select and document each varga convention before implementing D2/D3/D7/D9/D10/D12/D60. Add chart layout fixtures.
3. Dasha periods and yoga engines: explicit year length, nested period boundaries, rule citations, Ashtakavarga tables and fixtures. Avoid claiming a universal school of interpretation.
4. PostgreSQL/SQLAlchemy repositories with Alembic migrations; separate saved birth records from deterministic calculations. Define retention and user access controls before persisting birth details.
5. Extend the implemented Next.js/React/TypeScript dashboard with verified timelines, Panchang, full translation coverage and dedicated PDF generation. The current dashboard already has the birth form, API proxy, North/South D1 charts, planetary table, core Hindi labels, current sky action and print stylesheet.
6. Optional LLM adapter accepting only validated calculation payloads. Keep generated interpretation separate from calculated facts.
7. Docker Compose backend/frontend/PostgreSQL, integration tests and deployment licensing review. Compose is deferred until actual dependent services exist.

A database, comprehensive multi-planet transit/event searches, additional vargas, full yoga/strength/Panchang engines, dedicated PDF generation and an LLM adapter remain unimplemented. D1-D12, Vimshottari, the named insight patterns and the Saturn sign search are implemented; see calculations.md for their exact limits. Live hosting still requires deployment verification. The integrated frontend lives in `frontend/`: `app/api/positions` is the server-only API adapter, `lib/types.ts` defines response types, and `components/chart.tsx` contains chart rendering. Frontend code never calculates astronomical positions; chart placement consumes backend results. Names and place labels are presentation data; only coordinates and calculation options are sent to the backend.

## Presentation language

`components/language.tsx` owns the shared English/Hindi setting, browser preference, document language and title. `lib/translations-hi.ts` is the Hindi message catalog; `lib/i18n.ts` handles exact catalog entries and explicit templates for computed narratives. Components translate their rendered presentation trees while preserving option values, API identifiers, URLs, callbacks and stable React keys. No DOM text replacement or remote translation service is used. Language changes rerender existing calculations and report data, including dates and copy/print output. User-provided chart names are explicitly excluded from translation. Translation tests cover static visible/accessibility text, names, report templates and errors; browser checks exercise mode switching, retained reports, preferences and user data.

## Place search

`application/places.py` searches packaged GeoNames country files and returns stable place IDs, representative coordinates and IANA zones. `app/api/places/*` proxies same-origin browser requests to FastAPI. `components/place-picker.tsx` provides country selection, debounced autocomplete, duplicate-name disambiguation, keyboard navigation, cancellation and manual fallback. The parent birth form owns confirmed location state and clears stale coordinates on edits. `scripts/build_places.py` refreshes the public CC BY 4.0 data and generated frontend catalogs; package-data configuration includes these assets in Python distributions.
