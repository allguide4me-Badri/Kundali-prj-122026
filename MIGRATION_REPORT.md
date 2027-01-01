# Zero-cost migration — stage 1

**Current policy — AGPL release, 2027-01-01:** the owner has chosen public
AGPL-3.0-only application source and the existing Swiss engine's AGPL route.
The earlier proprietary-source/Swiss-removal acceptance criteria are superseded
for this release. Licence metadata, retained notices and exact-release source
downloads are implemented; see [AGPL release instructions](docs/AGPL_RELEASE.md).
No main merge, visibility change or production deployment is part of this work.
The migration/prototype sections below are historical, not current release gates.

**Current update — stage 2:** a locally tested Skyfield/JPL prototype now exists,
but a measured historical/future ascendant compatibility blocker prevents the
runtime switch. Full local results: **1,169 backend and 49 frontend tests passed**.
Swiss remains active; licensing acceptance is still **not met**. See the
[stage-two evidence and blocker report](docs/migration/SKYFIELD_PROTOTYPE_REPORT.md).
The remaining sections below preserve the stage-one record, including its
historical file/test counts; they do not describe completed replacement work.

Status: **INCOMPLETE — accuracy gate unresolved; not a cleared replacement build.**

## Implemented and validated

- Fetched origin and created `dev` from the fetched `origin/main`. Preserved the pre-existing untracked `PROJECT_AUDIT_REPORT.md`; it is not part of this stage's commit.
- Added `EphemerisProvider` and immutable engine metadata. Position, daily and insights services now accept the abstraction. Concrete engine selection is confined to the API composition root.
- Removed the hidden concrete-engine construction from Saturn scheduling. An injected provider now supplies both natal and transit calculations. Each insights service has its own eight-entry public-transit cache.
- Calculation responses obtain their engine name and daily astronomical source links from their provider. Existing JSON structure and current engine values remain compatible.
- Added two provider-substitution/cache regression tests and a reproducible, offline dependency metadata inventory.
- Dependencies added: **none**. Dependencies removed: **none**. No production deployment, visibility change or main-branch commit/push/merge was performed.

## Essential unresolved gate

The available regression suite does not establish independent numerical acceptance bounds for the replacement over 1200–2399. Several astronomy tests compare the adapter with the same Swiss library. There is no validated Skyfield implementation of all three existing ayanamsas, mean/true Rahu longitude and speed, ascendant and the exact Hindu solar-event convention in this repository.

Replacing those calculations with unvalidated offsets, node-crossing events or ordinary sunrise defaults would silently change behavior. No such substitution was made. This is an unresolved implementation/validation blocker, **not a claim that Skyfield cannot implement these features**. Implementation stops at the provider boundary until that gate can be cleared. See [calculation evidence](CALCULATION_VALIDATION_REPORT.md).

The historical-range kernel, its derived-file notices, its size and actual resource use also remain unvalidated. An excerpt from a long-range kernel is a candidate; modern short kernels alone do not preserve existing coverage. See [performance evidence](PERFORMANCE_REPORT.md).

## Verification

| Check | Result |
|---|---|
| Existing backend before edits | 1,159 passed, one existing deprecation warning; 18.59 s |
| Backend after edits | 1,161 passed, same warning; 28.86 s |
| Frontend after edits | 49 passed, 0 failed; 6.45 s; existing Node warnings |
| Dependency inventory | 27 Python lock entries, 72 npm entries, zero Python locked/installed version mismatches |
| npm audit | 0 known advisories returned; native/OS and Python advisory clearance not established by this command |
| Whitespace validation | `git diff --check` passed |

Suite durations are observations, not isolated before/after application performance measurements. No existing numerical expectations were changed. No browser visual validation or replacement-engine numerical/performance test was performed.

## Acceptance status and remaining stages

| Requirement | Status |
|---|---|
| Zero paid engine/API subscriptions | No purchases or subscriptions introduced; replacement not delivered |
| Private application source without engine disclosure duties | **Not cleared**; existing Swiss dependency remains |
| No Swiss runtime/build dependency | **Not met**; existing package, adapter, tests and artifacts remain |
| Provider abstraction and dependency inversion | Implemented for positions/daily/insights and transit scanning |
| SkyfieldProvider and ayanamsa/node strategies | Not implemented; numerical gate open |
| Preserve existing date range/features/API | Existing engine retained; all current regressions pass |
| Full dependency/data/native licence clearance and notices | Pending; metadata inventory is evidence, not approval |
| Rate limits, concurrency/resource admission controls | Pending; not provided by this stage |
| Replacement memory/cold-start/free-hosting suitability | Not measured; no suitability claim |
| Complete secret/history and Python/native advisory scan | Pending; earlier audit findings are historical evidence only |

Next work must define and source an independent numerical matrix; implement and validate the sidereal/node/event strategies without Swiss source or protected tables; prepare a reviewed, reproducible historical JPL artifact; benchmark and constrain resource use; then switch the composition root and remove Swiss from all replacement artifacts. Only after that should the complete replacement be described as compliant.

This stage changes **15 files** (six existing implementation files and nine added test/tool/report/inventory files). The preserved audit is excluded. Branch: `dev`. Commit identity and publication can be verified with `git log -1 --format=%H` and `git ls-remote origin refs/heads/dev`; the final handoff records the observed values.

Estimated additional paid services introduced: **$0/month**. A compliant operational replacement cost and free-tier capacity remain unverified.

## Publication blocker

The push attempt was rejected by automatic approval review because the external destination was unverified for exporting private application source and reports. A subsequent read-only GitHub API check identified the exact configured repository, `allguide4me-Badri/Kundali-prj-122026`, as **public** (`private: false`, `visibility: public`). [Repository identity endpoint](https://api.github.com/repos/allguide4me-Badri/Kundali-prj-122026).

Publishing this stage there would expose the new source and reports publicly, conflicting with the private-source requirement. No push retry or alternate publication route was used. No visibility setting was changed. Push status: **BLOCKED; local commit only**, pending an explicit decision about public publication. The pre-existing untracked audit remains excluded and preserved.
