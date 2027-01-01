# Stage 2 — open-source replacement experiment

Status: **BLOCKED FROM RUNTIME SWITCH**. Work remains local on `dev`.

The licensing objective is a complete replacement of Swiss Ephemeris, not merely
publishing the source or using a REST wrapper. Skyfield is MIT-licensed and is a
viable candidate. The new prototype imports no Swiss code and uses no copied
Swiss source or protected data tables. It is deliberately outside the
application package discovery and is not the selected calculation engine.

## Implemented evidence

- `prototypes/skyfield_provider.py`: candidate planetary, speed, mean/true-node,
  ascendant, ayanamsa, solar, luminary and Saturn operations through the existing
  provider contract. Uses request-local time/frame objects, no mutable global
  sidereal mode, a bounded planetary cache and no runtime network calls.
- `scripts/prepare_ephemeris.py`: explicit offline-provisioning tool using
  bounded, verified HTTP byte-range responses from official NAIF source files.
  It selects the required bodies, attributes the modified product and combines
  historical and modern DE441 segments. Actual polynomial coverage is checked,
  not just the potentially misleading summary date range.
- Generated a **124,320,832-byte (118.56 MiB)** local candidate kernel covering
  1199–2401 with light-time/differentiation margins around the input interval.
  Source selection/checksum are recorded in [candidate-kernel.json](candidate-kernel.json).
  The binary is ignored and was not committed or published.
- Retrieved seven JPL Horizons apparent-coordinate reference cases for the Sun,
  Moon and five classical planets at 2000-01-01 12:00 UTC. The fixtures retain
  the exact public query URLs and use no personal data. Seven transformation
  checks pass with a 0.2-arcsecond gate at that epoch. The eighth new test checks
  actual kernel segment coverage. Tests never download data automatically.
- Saved 48 synthetic compatibility snapshots (eight years, three ayanamsas,
  two node modes) as differences only in
  [candidate-comparison.json](candidate-comparison.json). This is a consistency
  comparison against the old engine, not independent observational accuracy.
- Preserved the exact installed Skyfield/jplephem/NumPy/sgp4/certifi licence/notice files
  under [candidate-notices](candidate-notices), including NumPy native-library
  conditions. Package versions and notice paths are in
  [candidate-software.json](candidate-software.json).

## Material compatibility blocker

The sampled 2399-06-15 12:00 UTC case produces an approximately **236-second
UT1 difference** between the engines' Earth-rotation predictions. The Lahiri
ascendant differs by about **0.8423 degrees**. The largest ascendant difference
across the 48 snapshots is **0.84253 degrees**. This can change house/varga
classifications near boundaries and cannot be silently accepted.

At 1200 the sampled Lahiri Moon longitude differs by about **3.38 arcseconds**;
the largest ayanamsa difference across all snapshots is **0.876 arcseconds**.
Raman/KP epoch/precession conventions need independent review. The sampled
Lahiri physical-planet differences from 1900 onward are at most **0.0176
arcseconds**, but those observations do not clear historical ascendants or
all sidereal definitions.

The prototype's node-longitude maximum differences across the sampled modes
are approximately 1.82 arcseconds (mean) and 0.886 arcseconds (true). The mean
node uses the published IERS lunar fundamental argument; the true node is the
instantaneous geocentric lunar orbital-plane intersection, not a monthly
crossing event. Neither has full historical independent acceptance.

These are differences between models, **not a finding that the replacement is
physically less accurate**. Independent time-scale and historical frame
references are needed to assess which differences represent changed conventions
or errors. Altering expected tests, inventing offsets to fit the old engine,
copying protected tables or narrowing the range was not used to hide the gap.

Known prototype limitations also include derivative stencils at the outer
input-year edges and an unvalidated five-minute solar-search grid near grazing
polar events. No production feature has been switched to those algorithms.

## Licensing path and limits

| Candidate | Exact evaluated version | Evidence |
|---|---|---|
| Skyfield | 1.55 | Installed MIT notice; upstream MIT licence checked |
| jplephem | 2.24 | Installed MIT notice; upstream MIT licence checked |
| sgp4 | 2.27 | Installed MIT notice; upstream MIT licence checked |
| NumPy | 2.4.6 Windows wheel | BSD-led package; 17 bundled licence/notice files retained |
| certifi | 2026.11.20 | Existing transitive dependency; MPL covered-file conditions still apply |
| DE441 derived excerpt | Exact checksum in manifest | Official NAIF data source/rules; derived-product attribution included |

NumPy's wheel additionally identifies OpenBLAS/LAPACK and GCC runtime code. Its
GCC runtime notice includes **GPL-3.0-or-later WITH GCC-exception-3.1**. The
exception permits eligible combinations with independent proprietary modules;
this is not a blanket AGPL or application-source-disclosure requirement. It does
not erase obligations for the runtime itself. The deployment's Linux wheel and
other existing native components have not been cleared by inspecting this
Windows wheel. A final release must review the exact deployment artifacts.

Official evidence: [Skyfield MIT](https://github.com/skyfielders/python-skyfield/blob/master/LICENSE),
[jplephem MIT](https://github.com/brandon-rhodes/python-jplephem/blob/master/LICENSE.txt),
[sgp4 MIT](https://github.com/brandon-rhodes/python-sgp4/blob/master/LICENSE),
[NumPy licence](https://numpy.org/doc/stable/license.html),
[GCC Runtime Library Exception](https://github.com/gcc-mirror/gcc/blob/master/COPYING.RUNTIME),
[NAIF use/derived-kernel rules](https://naif.jpl.nasa.gov/naif/rules.html).

Production requirements, installed legacy engine, lock, active API factory,
legacy tests and build artifacts still contain Swiss Ephemeris. **The current
application is therefore not a completed private-source, zero-engine-fee
replacement.** The prototype's permissive licensing does not clear the existing
deployment or past distributions. No visibility change or public push occurred.

## Validation and cost

Full local regression run with experimental packages and kernel available:
**1,169 backend tests passed**, one existing deprecation warning, 22.86 seconds;
**49 frontend tests passed**, 2.59 seconds with existing Node warnings. The eight
prototype checks are included in the backend count. In an ordinary production-
dependency-only test environment, the optional prototype checks explicitly skip;
they are not evidence that the active application has been migrated.

The same eight candidate checks also passed in a separate local environment
containing the pinned candidate graph and pytest, with **both Swiss binding
modules confirmed absent** (`swisseph3` and `swisseph`). That isolated run took
4.16 seconds and `pip check` found no broken requirements. This demonstrates
that the candidate operations run without Swiss; it does not validate the full
application on the replacement or clear the documented compatibility blocker.

A bounded signature scan of the changed candidate/report text found zero
candidates for the checked private-key/common-token patterns. It did not scan
full history, binary files, personal data or vulnerable package advisories and
must not be described as complete security clearance.

Limited exploratory timings: one candidate sunrise query about 0.108 seconds;
100 distinct weekly Saturn queries about 0.646 seconds on this workstation.
These are not endpoint percentiles, concurrency/load tests, cold-start or process
memory benchmarks. No Render suitability or capacity claim is made. No paid
engine, API subscription or hosting service was introduced: incremental paid
services **$0/month**; a cleared operating replacement remains undelivered.

## Required next gate

Resolve the documented historical/future time-model, ascendant and named-zodiac
differences against independent references without copying protected Swiss
material. Validate range-edge derivatives and grazing/polar solar events. Only
then move a validated provider into the application, remove Swiss completely
from a clean replacement build and finish Linux/transitive/data licence,
security, rate-limit, concurrency and measured hosting acceptance checks.
