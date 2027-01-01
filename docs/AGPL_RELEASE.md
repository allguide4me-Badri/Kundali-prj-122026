# Grahaved AGPL release and source availability

On 1 January 2027 the project owner selected the **AGPL route** and authorized
the original application source to be released publicly. This supersedes the
earlier requirements to keep application source proprietary, avoid AGPL and
remove Swiss Ephemeris. The original constraints against merging into `main`,
changing repository visibility and deploying production still apply to this
work. Current implementation is on `dev`; publishing a branch is not deployment.

## What is licensed

Original application code, original build scripts and original documentation
are under **AGPL-3.0-only**, as stated in root `LICENSE`, `NOTICE`, Python project
metadata and frontend package metadata. Existing third-party software, datasets
and separately identified materials retain their own licences and notices.
The `private: true` npm setting prevents accidental npm-registry publication;
it does not make GitHub source private or negate the source licence.

Swiss Ephemeris remains the active engine. The AGPL choice allows the project's
engine licensing route to avoid a paid professional licence **when its AGPL
conditions are fulfilled**. It does not create a blanket compliance certificate
for unrelated hosting, assets or past deployments. Original Swiss copyright and
licence notices are retained at `third_party/notices/pyswisseph3/LICENSE` and in
the unmodified source distribution. No vendor endorsement or professional
licence is claimed. [Official terms](https://www.astro.com/swisseph/swephinfo_e.htm).

The Skyfield prototype is inactive historical work; its compatibility blocker
does not change the calculations of this Swiss-based release.

## Source offer for website users

Every page has a **Source code & licence** footer link, available in English and
Hindi. `/source` displays the copyright notice, redistribution/modification
permission, absence of warranty and licence link, and offers:

- a downloadable application source archive for the exact release commit;
- the official unmodified `pyswisseph3==3.2.1` source distribution, including its
  `libswe` sources and original licences;
- the full AGPL licence and a link to the repository's third-party notice index;
- downloadable notices for the frontend packages actually installed in that
  build, including bundled notice files inside packages such as Next.js.

The source archives are served by the application, without a sign-in, payment
or a requirement to disclose birth details. A pinned GitHub commit link is an
additional source route, not a substitute for the downloadable release files.
The official Swiss source archive is 7,516,284 bytes, SHA-256
`f34e4f4833b8bcd955d0266c3917bbccc63400d78a98c26e23e9c3be277f5539`.
Its version, URL, size and digest are recorded in `third_party/sources.json`.

The archive contains the project's preferred source and build/run instructions,
frontend/backend lock files, local place data/build script and notices. The
Swiss dependency source is offered as a separate archive alongside it. Other
unmodified package versions are identified by the lock files and Python notice
index, with upstream source-distribution indexes. If an operator modifies or
vendors another covered dependency, that dependency's matching source, build
inputs and applicable notices must also be made available; a metadata index is
not a substitute for missing corresponding source.

## Build the exact release

1. Use a clean, committed checkout of the release. Install Python requirements
   and run `npm ci` in `frontend`. Development source changes must be committed
   before a release build, because the offered archive is produced by Git.
2. Run the backend/frontend tests and TypeScript check. Build with
   `npm --prefix frontend run build`. Its `prebuild` hook invokes
   `frontend/scripts/prepare-source.mjs` before Next.js.
3. The hook refuses dirty **tracked** files, obtains `HEAD`, checks a configured
   `SOURCE_REVISION`/`RENDER_GIT_COMMIT` against it and verifies the Swiss source
   archive's exact size/checksum. A missing valid cached archive is downloaded
   from its pinned official PyPI URL with a bounded transfer and timeout.
   Failure blocks the build; it does not silently omit the source offer.
4. Generated downloads and `release.json` are written to
   `frontend/public/source/`, which is ignored by Git but included in the Next.js
   deployment. Keep that directory when packaging or copying the built site.
   `git archive` exports tracked files only; ignored logs, local environment
   files and the user's untracked audit are not included.
5. Serve the build locally and verify `/source`, every download, the manifest's
   hashes and a sample calculation. A public release must use matching frontend
   and API commits. Do not label the development fallback as a production offer.

API users can discover pinned repository/licence/notice/source-manifest links
at `/api/v1/source`; API responses also include `X-Source-Code`. Set
`SOURCE_REVISION` to the exact 40-character release commit when the platform
does not supply `RENDER_GIT_COMMIT`. A Render process without a valid revision
returns a structured 503 rather than advertising an unidentified release.
Local development can identify the `dev` tree with a null release revision.

## Dependency and dataset notices

`scripts/collect_python_notices.py` preserves installed notices for all 27
locked Python distributions. `third_party/python-notices.json` records their
versions, notice paths and upstream source indexes. The current committed
snapshot is from Windows; review the actual deployment's native artifacts and
preserve any additional platform-specific notices. Production frontend builds
collect notices from installed npm packages rather than treating optional
platform variants as all installed. No third-party file is relicensed by the
root application licence.

GeoNames remains CC BY 4.0 with the existing bundled source/change notice and
place-picker attribution. Time-zone data and native libraries retain their
component-specific terms. Logo provenance remains documented separately in
`docs/branding.md`; AGPL is not a grant of third-party trademark rights.

## Release boundaries and operations

This change does not merge to `main`, alter repository visibility, purchase a
licence, create hosting resources, change DNS or deploy. Existing running
services have not been replaced by this work. Before a separately authorized
deployment, ensure its exact corresponding source and notices are accessible,
verify the live footer/downloads/API source metadata, and keep the source for
versions still offered to users. Third-party services must not be assumed to
carry the source offer automatically.

Do not publish credentials, customer birth records, private `.env` values or
access logs. The release exporter excludes untracked/ignored files; it cannot
make a secret safe if someone deliberately commits it. Maintain source/history
and asset reviews before publication. Source availability does not by itself
implement API rate limiting, resource admission or a full security audit.

No paid engine or API subscription was purchased or added. This release route
has **zero engine licence fee conditional on complying with AGPL**; hosting,
domains and account usage remain separate operational matters.
