# Licence compliance — migration stage 1

**Current choice — AGPL, 2027-01-01:** original application source is now
AGPL-3.0-only and Swiss is retained under the AGPL route, as authorized by the
owner. This supersedes the earlier private-source requirement. Root LICENSE and
NOTICE, Python/npm metadata, a bilingual network source offer, verified Swiss
source archive and retained dependency notices implement that choice. The
engine licence fee is zero when the AGPL conditions are fulfilled; no
professional licence is claimed. This is not certification of past deployments
or every platform's native obligations. See [release scope](docs/AGPL_RELEASE.md).
The private-source migration findings below remain historical evidence.

**Stage-two update:** the MIT/BSD-led Skyfield candidate graph has been evaluated
locally, with exact installed notices preserved, including NumPy's native/GCC
runtime exception conditions. An attributed 124,320,832-byte JPL candidate
excerpt was built locally. These are experimental artifacts, not a cleared
replacement deployment. Swiss remains active. See the
[candidate licensing evidence and blockers](docs/migration/SKYFIELD_PROTOTYPE_REPORT.md).
The sections below retain stage-one findings; statements about no kernel or
candidate being evaluated describe that earlier stage.

**NOT CLEARED for a private-source zero-cost replacement release.** Swiss Ephemeris remains installed, locked, imported by its adapter and selected at runtime. This stage does not resolve its existing licensing issue. No dependencies, kernel, protected data tables or copied third-party calculation source were added.

## Reproducible inventory

Run from the repository root using its Python environment:

```powershell
.venv/Scripts/python.exe -B scripts/migration_inventory.py --output docs/migration/dependency-inventory.json
```

[Machine-readable inventory](docs/migration/dependency-inventory.json): all **27** Python lock entries and all **72** npm lock entries, including optional platform variants and development dependencies. Python installed versions match all 27 lock entries. Records include Python requirements, licence metadata, available licence-file paths and upstream project URLs; npm records retain lock paths, versions, licence expressions and optional/dev flags.

This is a package-metadata inventory, **not complete software/data licence verification**. It excludes OS/interpreter/build tools, nested native codec components, datasets and assets. Review of those and official version-specific notices remains required. The earlier audit contains baseline package assessments; it is not a clearance for a future replacement.

## Findings and official evidence

| Component | Finding / required action |
|---|---|
| Current pyswisseph3 | Existing AGPL/professional dual-licence issue remains. Must be absent from a validated replacement environment, lock, wheel/container, tests and generated metadata before acceptance. Merely removing service imports does not remove runtime use. |
| Skyfield candidate | Upstream [MIT licence](https://github.com/skyfielders/python-skyfield/blob/master/LICENSE) reviewed. Not installed or pinned in this stage. Exact selected release and transitive/native payload review remains pending. |
| JPL/NAIF candidate data | [NAIF rules](https://naif.jpl.nasa.gov/naif/rules.html) permit use and commercial use subject to their terms. Unmodified-kernel redistribution and derived-kernel annotation/attribution have different requirements. No exact file, comments, provenance, checksum or derived artifact has been reviewed. Do not label all NASA-associated data public domain. |
| NumPy / jplephem / sgp4 candidate graph | No replacement dependency graph selected. Review exact release licences, bundled native code and data before adding it. Skyfield's licence alone does not clear the graph. |
| GeoNames | Existing source is [CC BY 4.0](https://www.geonames.org/export/); preserve current dataset notices and UI attribution. No place data changed. |
| tzdata / IANA | Preserve package and dataset-specific notices; host time-zone database may differ from packaged data. Version-effective deployment verification remains pending. |
| sharp/libvips optional native payloads | Existing lock contains LGPL expressions. Those require component-specific compliance review; LGPL does not automatically require disclosure of proprietary application source. No compatibility clearance is asserted. |
| certifi, caniuse-lite, fonts/assets | File/data attribution and covered-component obligations require review beyond MIT/BSD/Apache application-package metadata. Existing materials were not removed or relicensed. |

Third-party notices are tracked in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); that document explicitly remains an incomplete release notice bundle.

## Security evidence and limits

`npm --prefix frontend audit --json --ignore-scripts` returned **zero known advisories** in this stage. This does not scan Python, operating-system packages or every native codec. A new Python/OSV scan, dedicated current secret scan, binary/asset inspection and complete history scan were not performed. The earlier audit's bounded scans remain historical evidence only. No credentials, logs, personal birth records or repository visibility settings were published by this stage.

Acceptance requires exact version/source/artifact inventory, official licence verification and applicable notices for the selected replacement graph and kernel; proof of no AGPL or application-source-disclosure obligation; removal of Swiss from clean replacement builds; and current advisory/secret checks. These gates remain open.

## Repository privacy finding

A read-only check of the [configured GitHub repository](https://api.github.com/repos/allguide4me-Badri/Kundali-prj-122026) returned `private: false` and `visibility: public`. No visibility change was made. The stage-one push was rejected by automatic approval review before execution; it was not retried after discovering public visibility. The new source/reports remain in the local dev commit. A licence that permits private source does not itself make a public Git repository private.
