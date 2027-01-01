"""Preserve installed locked Python dependency notices without relicensing them."""
import importlib.metadata as metadata
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]


def collect():
    packages = []
    for line in (ROOT / "requirements.lock.txt").read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        name, version = line.strip().split("==", 1)
        dist = metadata.distribution(name)
        if dist.version != version:
            raise RuntimeError(f"Installed version does not match lock for {name}")
        copied = []
        for entry in dist.files or []:
            relative = str(entry).replace("\\", "/")
            if ".dist-info/" not in relative or not any(t in relative.lower() for t in ("license", "copying", "notice")):
                continue
            target = ROOT / "third_party/notices/python" / name / relative.split(".dist-info/", 1)[1]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(dist.locate_file(entry), target)
            copied.append(target.relative_to(ROOT).as_posix())
        packages.append({"name": name, "version": version,
                         "declared_license": dist.metadata.get("License-Expression") or dist.metadata.get("License"),
                         "source_index": f"https://pypi.org/project/{name}/{version}/#files",
                         "notice_files": copied})
    output = ROOT / "third_party/python-notices.json"
    output.write_text(json.dumps({"scope": "Installed locked Python distributions; platform-specific native obligations require matching deployment review", "packages": packages}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"packages": len(packages), "notice_files": sum(len(p["notice_files"]) for p in packages),
                      "packages_without_notice_files": [p["name"] for p in packages if not p["notice_files"]]}))


if __name__ == "__main__":
    collect()
