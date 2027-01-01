# Performance and hosting — migration stage 1

**Current release:** Swiss is retained under AGPL, so candidate Skyfield timings
below are not production estimates. Source downloads are static release files,
prepared at build time. The verified Swiss source archive adds about 7.17 MiB
alongside the compressed project source and installed frontend notices. There
are no new paid services or runtime source downloads. Live deployment memory,
traffic and capacity were not measured by this change. See
[release behavior](docs/AGPL_RELEASE.md).

**Stage-two update:** the attributed full-range candidate kernel is 124,320,832
bytes (118.56 MiB). Limited workstation probes measured one sunrise at about
0.108 s and 100 weekly Saturn queries at about 0.646 s. Application cold start,
RSS/working set, endpoint percentiles, load and Render suitability remain
unmeasured. See [candidate details](docs/migration/SKYFIELD_PROTOTYPE_REPORT.md).
The sections below preserve the earlier stage-one record.

**Replacement hosting suitability: NOT MEASURED.** No benchmark-backed Render capacity claim is made.

Observed development test-suite durations: existing backend before edits 18.59 s; backend after edits 28.86 s (two additional tests); frontend 6.45 s. These runs were not isolated performance experiments and do not establish API latency, a regression or an improvement. Process working set/RSS, peak memory, interpreter/application cold start and endpoint p50/p95/p99 were not measured. Replacement before/after figures are unavailable.

Implemented: eight-entry per-insights-service transit LRU, with a test for provider isolation, hit reuse and eviction capacity. Existing daily request-local luminary cache remains bounded at 512 entries. Not implemented: API rate limits, global concurrent-work admission, in-flight cache-miss deduplication, bounded anonymous work budgets and process memory limits. Production readiness remains blocked on those controls and measurements.

## Dataset evaluation

| Candidate | Published approximate size / coverage | Decision for unchanged range |
|---|---|---|
| DE421 | 17 MB; about 1900–2050 | Insufficient |
| DE440s | 32 MB; about 1849–2150 | Insufficient |
| DE440 | 114 MB; about 1550–2650 | Insufficient at early endpoint |
| DE406 | 287 MB; about -3000–3000 | Covers range; older-model accuracy must be evaluated |
| DE441 | 3.1 GB; about -13200–17191 | Covers range; full download is undesirable |
| Long-range kernel excerpt | Size not measured | Candidate only; requires provenance, segment/light-time margins and data validation |

These are rounded upstream descriptions, not inspected segment endpoints or deployment measurements. [Skyfield's kernel selection and excerpt documentation](https://rhodesmill.org/skyfield/planets.html) describes extracting a requested interval using HTTP byte ranges. This avoids concluding that a multi-gigabyte full file is mandatory. No astronomical dataset was downloaded, extracted, bundled or approved in this stage.

Future benchmark must include application/import cold start, memory with a real historical kernel, repeated and unique-key positions/daily/52-year Saturn scans, mixed-mode concurrent requests and overload rejection. Use synthetic requests, bounded sample counts, explicit hardware/environment and reproducible commands. Set numerical-library thread budgets before NumPy import, then measure rather than assuming that bounded cache entries imply bounded memory. [Skyfield efficiency guidance](https://rhodesmill.org/skyfield/accuracy-efficiency.html).

The repository configures two free Render services; actual account quotas and deployed settings were not inspected. No infrastructure was added or deployed. Additional paid services introduced: **$0/month**. Ongoing compliant replacement cost/capacity is not certified until the replacement and resource controls exist.
