"""Record dependency evidence without treating package metadata as legal clearance.

Run with the project's Python environment. No network requests are made.
"""
import argparse
import importlib.metadata as metadata
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]


def inventory():
    python = []
    for line in (ROOT / "requirements.lock.txt").read_text().splitlines():
        match = re.fullmatch(r"([A-Za-z0-9_.-]+)==([^\s;]+)", line.strip())
        if not match:
            if line.strip() and not line.lstrip().startswith("#"):
                raise ValueError("Unsupported requirement format; inventory must not omit entries")
            continue
        name, version = match.groups()
        try:
            dist = metadata.distribution(name)
        except metadata.PackageNotFoundError:
            python.append({"name": name, "locked_version": version, "installed_version": None,
                           "verification": "missing installed distribution"})
            continue
        python.append({
            "name": name, "locked_version": version, "installed_version": dist.version,
            "license_expression": dist.metadata.get("License-Expression"),
            "license_field": dist.metadata.get("License"),
            "license_classifiers": [c for c in dist.metadata.get_all("Classifier", [])
                                    if c.startswith("License ::")],
            "project_urls": dist.metadata.get_all("Project-URL", []),
            "requires_dist": dist.requires or [],
            "license_files": [str(f).replace("\\", "/") for f in dist.files or []
                              if any(term in str(f).lower() for term in ("license", "copying", "notice"))],
            "verification": "metadata only; official licence and native payload review pending",
        })
    lock = json.loads((ROOT / "frontend/package-lock.json").read_text())
    npm = []
    for path, package in sorted(lock["packages"].items()):
        if not path:
            continue
        npm.append({"path": path, "version": package.get("version"),
                    "license": package.get("license"), "optional": package.get("optional", False),
                    "dev": package.get("dev", False),
                    "verification": "lock metadata only; official licence and native payload review pending"})
    return {"status": "UNVERIFIED_INVENTORY_NOT_A_COMPLIANCE_CERTIFICATE",
            "scope": "all requirements.lock.txt entries and all npm lock packages, including optional targets",
            "excluded": ["OS packages", "Python interpreter and build environment", "nested native codec components",
                         "datasets and assets; see LICENCE_COMPLIANCE.md"],
            "python": python, "npm": npm}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    result = inventory()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({"python_packages": len(result["python"]), "npm_packages": len(result["npm"]),
                      "python_version_mismatches": sum(p["installed_version"] != p["locked_version"]
                                                       for p in result["python"])}))
