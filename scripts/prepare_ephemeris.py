"""Build a named, attributed DE441 excerpt using official HTTP range requests.

No downloads occur in the calculation provider. Run explicitly during provisioning.
"""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile
from urllib.request import Request, urlopen

from jplephem.daf import DAF
from jplephem.excerpter import RemoteFile, write_excerpt
from jplephem.spk import SPK


TARGETS = {1, 2, 3, 4, 5, 6, 10, 301, 399}
START, END = 2158985.5, 2598007.5  # Gregorian 1199-01-01 .. 2401-01-01 TDB.
BASE = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/"
MODIFIER = "Kundali Project maintainers"


class CheckedRemoteFile(RemoteFile):
    def read(self, size):
        if not 0 < size <= 128 * 1024 * 1024:
            raise ValueError("Unexpected ephemeris transfer size")
        end = self.offset + size - 1
        request = Request(self.url, headers={"Range": f"bytes={self.offset}-{end}"})
        with urlopen(request, timeout=45) as response:
            expected = f"bytes {self.offset}-{end}/"
            if response.status != 206 or not response.headers.get("Content-Range", "").startswith(expected):
                raise RuntimeError("Source did not honor the exact HTTP byte range")
            data = response.read(size + 1)
        if len(data) != size:
            raise RuntimeError("Incomplete or excessive ephemeris response")
        self.offset += size
        return data


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def validate(path):
    with SPK.open(str(path)) as kernel:
        for target in TARGETS:
            segments = [s for s in kernel.segments if s.target == target]
            intervals = sorted((s.start_jd, s.end_jd) for s in segments)
            cursor = START
            for lo, hi in intervals:
                if lo > cursor:
                    raise RuntimeError(f"Coverage gap for target {target}")
                cursor = max(cursor, hi)
            if cursor < END:
                raise RuntimeError(f"Insufficient coverage for target {target}")
            # Check the actual polynomials, not just potentially optimistic
            # summary headers. This catches out-of-range upstream excerpts.
            for segment in segments:
                for jd in (segment.start_jd + 0.001, segment.end_jd - 0.001):
                    segment.compute(jd)


def build(output):
    output.parent.mkdir(parents=True, exist_ok=True)
    sources = []
    with tempfile.TemporaryDirectory(dir=output.parent) as temporary:
        temporary = Path(temporary)
        excerpts = []
        for part in (1, 2):
            url = BASE + f"de441_part-{part}.bsp"
            with CheckedRemoteFile(url) as remote:
                kernel = SPK(DAF(remote))
                bounds = [(s.start_jd, s.end_jd) for s in kernel.segments if s.target in TARGETS]
                lo = max(START, max(b[0] for b in bounds))
                hi = min(END, min(b[1] for b in bounds))
                comments = kernel.daf.comments()
                attribution = (
                    f"Derived excerpt producer/modifier: {MODIFIER}.\n"
                    "This is NOT an original NASA/JPL distribution or an endorsed product.\n"
                    "Modification: retain selected polynomial records/bodies/date interval only.\n"
                    f"Original data source: {url}\n"
                    "Terms: https://naif.jpl.nasa.gov/naif/rules.html\n"
                    "The following historical comments identify the ORIGINAL data producer only.\n\n"
                )
                kernel.daf.comments = lambda: attribution + comments
                summaries = [(name, values) for name, values in kernel.daf.summaries() if values[2] in TARGETS]
                excerpt = temporary / f"part-{part}.bsp"
                with excerpt.open("w+b") as stream:
                    write_excerpt(kernel, stream, lo, hi, summaries)
                excerpts.append(excerpt)
                sources.append({"url": url, "start_jd_tdb": lo, "end_jd_tdb": hi})
        combined = temporary / "combined.bsp"
        combined.write_bytes(excerpts[0].read_bytes())
        with combined.open("r+b") as stream, SPK.open(str(excerpts[1])) as modern:
            destination = DAF(stream)
            for name, values in modern.daf.summaries():
                destination.add_array(name, values, modern.daf.read_array(values[-2], values[-1]))
        validate(combined)
        manifest = {"status": "candidate; numerical and licence review required",
                    "file": output.name, "producer": MODIFIER,
                    "original_data_producer": "NASA/JPL; Park et al. (2021), doi:10.3847/1538-3881/abd414",
                    "terms": "https://naif.jpl.nasa.gov/naif/rules.html",
                    "sources": sources, "targets": sorted(TARGETS),
                    "start_jd_tdb": START, "end_jd_tdb": END,
                    "bytes": combined.stat().st_size, "sha256": digest(combined)}
        combined.replace(output)
        output.with_suffix(".json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    build(parser.parse_args().output)
