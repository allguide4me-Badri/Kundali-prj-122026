# Calculation architecture — migration stage 1

**Current release:** the existing Swiss adapter remains selected under the
owner-authorized AGPL route. A new `/source` page serves release-specific
application/engine source archives prepared before the frontend build. API
source metadata is exposed at `/api/v1/source` and in `X-Source-Code`. No public
calculation response body or engine algorithm changed. See the
[release/source architecture](docs/AGPL_RELEASE.md). The prototype discussion
below is historical and is not the current deployment strategy.

**Stage-two update:** `prototypes/skyfield_provider.py` implements experimental
astronomy operations for evaluation, outside the packaged `backend` tree.
`scripts/prepare_ephemeris.py` provisions candidate data explicitly. The API
composition root still selects the legacy adapter because measured time-model/
ascendant differences block rollout. See the
[candidate report](docs/migration/SKYFIELD_PROTOTYPE_REPORT.md).

Status: provider boundary implemented; active engine remains Swiss Ephemeris.

```mermaid
flowchart TD
  API[FastAPI composition root] --> Provider[EphemerisProvider]
  API --> Positions[PositionService]
  API --> Daily[DailyService]
  API --> Insights[InsightsService]
  Positions --> Provider
  Daily --> Provider
  Insights --> Positions
  Insights --> Schedule[Bounded provider-specific transit cache]
  Schedule --> Provider
  Swiss[Existing Swiss adapter] -. implements .-> Provider
  Skyfield[Future validated Skyfield adapter] -. planned .-> Provider
```

`backend/app/domain/models.py` owns the structural provider protocol and immutable `EngineMetadata`, `Sky` and `RawPosition` values. The old `Ephemeris` name aliases the expanded protocol for source compatibility.

The provider contract includes full sky calculation, luminary positions, Saturn longitude/speed, solar events and metadata. `calculate` returns sidereal longitude, latitude, AU distance, daily speed (whose sign supplies retrograde status), both nodes, ascendant and ayanamsa. Existing domain rules build the twelve whole-sign houses, D1–D12, labels, dasha, Panchang and interpretations from those values. Unsupported astronomy must raise an error; no alternate model may be silently substituted.

Application services have no import from the concrete astronomy adapter. `main.get_engine` is the composition root and FastAPI dependency override point. Production uses one cached provider. The default insights service is reused to retain its transit cache; overridden providers get a separate service and do not enter the default cache. An overridden provider need not be hashable. Daily execution retains its existing request-local 512-entry luminary cache.

Each `InsightsService` wraps the transit scanner with an eight-entry LRU keyed by ayanamsa and start/end instants, bound to that service's provider. Only public geocentric transit data enter it; birth input is not a cache key. Entry count is bounded, but process memory and concurrent expensive cache misses are not yet constrained. Existing scanner/request interval limits still apply. There is no new rate limit or admission control.

Adapter pattern: the existing engine implements the application-facing protocol. Dependency inversion: services consume that protocol and receive the engine from the composition root. Planned strategy pattern: independently specified ayanamsa and mean/true-node algorithms inside `SkyfieldProvider`. Those strategies and the Skyfield adapter are **not implemented or validated in this stage**.

REST paths and response keys remain unchanged. Engine name and daily astronomy reference links now come from provider metadata; the existing engine continues to emit its original values. No frontend, request schema or hosting configuration changed.

The synthetic provider test checks all three calculation routes and cache isolation. It proves dependency routing, not astronomical correctness. See [validation](CALCULATION_VALIDATION_REPORT.md) before switching providers.
