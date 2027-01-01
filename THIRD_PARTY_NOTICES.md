# Third-party notices — migration stage 1

## Current AGPL release notices

The application's original code is AGPL-3.0-only; third-party materials retain
their own terms. Root [LICENSE](LICENSE) and [NOTICE](NOTICE) state the project
grant and absence of warranty. Original notices are preserved verbatim:

- Swiss binding/engine: [original Swiss notice](third_party/notices/pyswisseph3/LICENSE).
  The project selects the AGPL route. Exact official unmodified source is
  identified by [version, size and checksum](third_party/sources.json) and is
  served alongside the release application source. Vendor/authors are not
  endorsing this application; their copyright notice is preserved only as required.
- Locked Python packages: [notice index](third_party/python-notices.json), with
  31 copied notice files for all 27 installed locked distributions. Source
  indexes identify the unmodified upstream versions. The committed snapshot is
  Windows-specific; deployment-native additions must be retained as well.
- Frontend packages: each production build collects installed package notices,
  including notices bundled within packages such as Next.js. Download them from
  the `/source` page. Uninstalled optional platform variants are not represented
  as shipped components; a lock expression alone is not the native notice bundle.
- GeoNames: the existing [dataset/source/change notice](backend/app/data/places/LICENSE.txt)
  and visible place-picker attribution remain. Dataset licence is CC BY 4.0.
- Time-zone data and other native libraries retain their separate notices.
  Experimental candidate notices below are not evidence that the candidate is deployed.

Read [AGPL source availability and operator duties](docs/AGPL_RELEASE.md).
The earlier sections below are preserved as a historical migration record and
do not replace this release's actual source/notice offer.

**Stage-two update:** exact installed licence/notice copies for the experimental
Skyfield, jplephem, NumPy, sgp4 and certifi artifacts are retained in
[candidate-notices](docs/migration/candidate-notices). The candidate's
[version/notice index](docs/migration/candidate-software.json) and
[kernel provenance](docs/migration/candidate-kernel.json) accompany them.
No astronomical binary is committed or published. This is not a complete Linux
deployment notice bundle or an assertion that Swiss has been removed. The
sections below retain the earlier stage-one notice record.

**INCOMPLETE RELEASE BUNDLE.** This index does not replace required verbatim licences, copyright notices or dataset conditions. No new third-party software or astronomical dataset is distributed by this stage; existing dependency/data obligations remain.

- Existing Python and npm materials: see the [dependency inventory](docs/migration/dependency-inventory.json) for exact locked versions, declared licences and installed Python licence-file paths. Retain the licences and notices shipped with those distributions. All official version-specific and nested native-component checks are still pending.
- Existing GeoNames place data: GeoNames, [source and terms](https://www.geonames.org/export/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve bundled dataset source/change metadata and the existing place-picker attribution. This migration stage makes no dataset changes.
- Existing time-zone data: retain Python tzdata's package licence and the included IANA database notices; do not assume the package licence alone describes every data file.
- Existing Swiss Ephemeris binding: its distributed licence remains applicable while the old engine is present. This report grants no professional rights or exception. Removal from an eventual replacement does not relicense historical artifacts.
- Proposed Skyfield: copyright and MIT permission/disclaimer text must accompany any future distributed release that includes it. [Upstream licence](https://github.com/skyfielders/python-skyfield/blob/master/LICENSE). It is not added by this stage.
- Proposed JPL/NAIF kernel: no file is included yet. Preserve applicable original comments and terms for an unmodified file. If a kernel is excerpted or otherwise modified, review the [NAIF kernel rules](https://naif.jpl.nasa.gov/naif/rules.html), change its identity/metadata appropriately and validate the derived product before distribution. Record the original producer and the modifier's provenance without implying the original producer endorses modifications.

Do not use this index as proof of complete compliance. Before release, assemble the actual required licence texts and attributions for every shipped Python/npm/native/data/asset component, including any component-specific source or relinking obligations that apply without requiring application-source disclosure.
