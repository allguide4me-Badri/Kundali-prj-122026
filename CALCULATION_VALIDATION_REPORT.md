# Calculation validation — migration stage 1

**Current release decision:** retain Swiss under AGPL. No astronomy formulas,
existing numerical expectations, request contracts or supported date intervals
were changed for this licensing release. The local suite including source-offer
checks passed **1,172 backend tests**. Prototype differences below do not affect
the retained active engine. See [AGPL release instructions](docs/AGPL_RELEASE.md).

**Stage-two update:** seven independent JPL Horizons coordinate checks and one
actual kernel-coverage check now pass. A 48-snapshot compatibility comparison
found up to **0.84253 degrees** of ascendant difference. The runtime switch is
blocked; replacement accuracy is not certified. Full current local results:
1,169 backend / 49 frontend passing. See the
[measured candidate report](docs/migration/SKYFIELD_PROTOTYPE_REPORT.md).
The sections below retain the earlier stage-one validation record.

**Replacement accuracy: NOT VALIDATED. Runtime switch blocked.**

The existing backend suite passed before editing (1,159 tests) and after editing (1,161 tests). The frontend suite passed (49 tests). Two added tests use an explicitly synthetic provider to verify API injection and bounded cache isolation. They are not numerical reference data. Existing expected results were not edited.

## Concrete compatibility gaps

| Calculation | Evidence / unresolved work |
|---|---|
| Planet longitude, latitude, speed, retrograde | Existing direct-library comparisons are circular for engine replacement. Independent, sourced reference values, frames, time scales and acceptable errors across the full range are not established. |
| Lahiri, Raman, Krishnamurti | Require separately sourced zero points, epochs and precession conventions with independent historical validation. No hardcoded constant offsets were introduced. |
| Mean and true Rahu/Ketu | Skyfield's documented lunar-node finder locates crossing events, not the required longitude/speed at an arbitrary instant. Need independently specified mean/orbital-node models, ecliptic convention and numerical references. |
| Ascendant / twelve houses | Need quadrant, polar, UT1 and sidereal conversion validation before replacing the existing ascendant. Whole-sign domain logic remains unchanged. |
| Sunrise / sunset / Rahu Kalam | App requires geocentric Hindu disc-centre, no refraction, sea-level flat horizon. Skyfield's standard solar rise/set convention differs. A custom event model and independent polar/date-line/DST fixtures are required. |
| Panchang, Tithi, Yoga, Karana, Nakshatra/Pada | Domain regression coverage retained. Boundary timing accuracy depends on the unvalidated replacement luminaries/ayanamsa. |
| D1–D12 / Navamsa / Vimshottari and three dasha levels | Domain regression coverage retained. Replacement Moon/ascendant shifts can change labels and dasha dates; derived agreement is unmeasured. |
| Saturn transits, Sade Sati / Dhaiya, Yoga / Dosha | Existing rules retained. Provider injection now includes transit scans. Replacement event times, signs and interpretations remain unvalidated. |

Skyfield references: [lunar-node event semantics](https://rhodesmill.org/skyfield/almanac.html#lunar-nodes), [solar-event conventions](https://rhodesmill.org/skyfield/almanac.html#sunrise-and-sunset), [custom rise/set horizon API](https://rhodesmill.org/skyfield/api-almanac.html). Customization is possible; the gaps above do not establish impossibility.

## Supported intervals

Unchanged active-engine contract: natal **1200–2399 UTC**; daily local dates **1201–2398**; insights reference dates **1213-01-01 through 2358-12-31**, with birth/timezone and scan constraints still enforced. This is existing input support, not a measured uniform historical accuracy guarantee. Replacement supported interval: **none certified**.

## Gate to clear before switching

Create independently sourced, redistributable fixtures for each graha, both node modes and all ayanamsas over contemporary and historical dates. Record provenance, reference uncertainties, frames, time scales, atmospheric/horizon convention and explicit error budgets. Compare angles with circular differences and speeds with sign/station tests. Cover 0/360 wraps, sign/Nakshatra/pada edges, interval endpoints, leap/DST ambiguity, historical offsets, polar events and concurrent mixed modes. Event solver precision must be distinguished from physical model accuracy. Validate derived classifications and dasha dates as well as angular errors.

No independent fixture matrix, replacement numerical error distribution, full-range comparison or replacement concurrent numerical test has been produced. It would be misleading to report accuracy parity from the passing existing-engine regressions.
