"""Optional experimental checks; never select this adapter in the application."""
from datetime import datetime
import importlib.util
import json
import os
from pathlib import Path

import pytest

from app.domain.models import Ayanamsa, NodeMode


ROOT = Path(__file__).resolve().parents[2]
REFERENCES = json.loads((Path(__file__).parent / "fixtures/horizons-j2000.json").read_text())


@pytest.fixture(scope="module")
def candidate():
    pytest.importorskip("skyfield", reason="Experimental requirements are not production dependencies")
    spec = importlib.util.spec_from_file_location("skyfield_prototype", ROOT / "prototypes/skyfield_provider.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    configured = os.environ.get("KUNDALI_PROTOTYPE_KERNEL")
    kernel = Path(configured) if configured else ROOT / ".local-logs/kundali-de441-full-candidate.bsp"
    if not kernel.is_file():
        if configured:
            pytest.fail("Explicit prototype kernel path is missing")
        pytest.skip("Provision the local experimental kernel explicitly; tests never download it")
    provider = module.SkyfieldProvider(kernel)
    yield provider
    provider.kernel.close()


@pytest.mark.parametrize("reference", REFERENCES, ids=lambda r: r["body"])
def test_candidate_apparent_coordinates_against_jpl_horizons(candidate, reference):
    instant = datetime.fromisoformat(reference["utc"])
    sky = candidate.calculate(instant, 28.6, 77.2, Ayanamsa.LAHIRI, NodeMode.TRUE)
    position = next(p for p in sky.positions if p.name == reference["body"])
    t = candidate._time(instant)
    nutation = float(t._nutation_angles_radians[0]) * 180 / 3.141592653589793
    tropical = (position.longitude + sky.ayanamsa_degrees + nutation) % 360
    delta = abs((tropical - reference["tropical_longitude"] + 180) % 360 - 180)
    # Horizons quantity 31 uses IAU76/80, versus Skyfield's newer frame.
    # 0.2 arcsec allows frame and body-centre/barycentre differences at J2000;
    # this is a transformation gate, not a full historical accuracy budget.
    assert delta * 3600 < 0.2
    assert abs(position.latitude - reference["latitude"]) * 3600 < 0.2


def test_candidate_kernel_has_actual_full_range_polynomial_coverage(candidate):
    spec = importlib.util.spec_from_file_location("prepare_ephemeris", ROOT / "scripts/prepare_ephemeris.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.validate(Path(candidate.kernel.path))
