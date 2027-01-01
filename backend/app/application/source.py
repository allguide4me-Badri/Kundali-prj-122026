"""Public AGPL source information; never include configuration secrets."""
import os
import re

REPOSITORY = "https://github.com/allguide4me-Badri/Kundali-prj-122026"


def source_information():
    revision = os.environ.get("SOURCE_REVISION") or os.environ.get("RENDER_GIT_COMMIT", "")
    if os.environ.get("RENDER") and not revision:
        raise RuntimeError("A Render release requires its source commit identifier")
    if revision and not re.fullmatch(r"[a-fA-F0-9]{40}", revision):
        raise RuntimeError("Source revision must be a complete Git commit identifier")
    ref = revision.lower() if revision else "dev"
    return {"license": "AGPL-3.0-only", "revision": revision.lower() or None,
            "source_url": f"{REPOSITORY}/tree/{ref}",
            "license_url": f"{REPOSITORY}/blob/{ref}/LICENSE",
            "notices_url": f"{REPOSITORY}/blob/{ref}/THIRD_PARTY_NOTICES.md",
            "release_instructions_url": f"{REPOSITORY}/blob/{ref}/docs/AGPL_RELEASE.md",
            "engine_source_manifest_url": f"{REPOSITORY}/blob/{ref}/third_party/sources.json"}
