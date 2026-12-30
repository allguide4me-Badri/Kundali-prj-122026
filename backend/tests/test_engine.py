from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import pytest
import swisseph3 as swe
from fastapi.testclient import TestClient

from app.application.time import resolve_local
from app.domain.models import Ayanamsa, NodeMode
from app.domain.vedic import dms, labels
from app.infrastructure.swiss import SwissEphemeris
from app.main import app

UTC = timezone.utc
ENGINE = SwissEphemeris()


def calculate(mode=Ayanamsa.LAHIRI, nodes=NodeMode.MEAN, instant=datetime(2000, 1, 1, 12, tzinfo=UTC)):
    return ENGINE.calculate(instant, 28.6139, 77.209, mode, nodes)


@pytest.mark.parametrize("nodes", list(NodeMode))
def test_nine_grahas_and_node_opposition(nodes):
    sky = calculate(nodes=nodes)
    assert len(sky.positions) == 9
    assert (sky.positions[-1].longitude - sky.positions[-2].longitude) % 360 == pytest.approx(180)
    assert sky.positions[-1].speed == sky.positions[-2].speed
    assert all(0 <= p.longitude < 360 for p in sky.positions)
    assert sky.positions[-2].speed < 0


def test_j2000_sun_sanity():
    # Swiss Ephemeris tropical J2000 apparent Sun ~280.369 degrees.
    # Coarse reference catches epoch/unit errors, not an independent accuracy proof.
    sky = calculate()
    tropical = (sky.positions[0].longitude + sky.ayanamsa_degrees) % 360
    assert tropical == pytest.approx(280.369, abs=0.01)
    assert sky.ayanamsa_degrees == pytest.approx(23.857, abs=0.01)


def test_independent_meeus_solar_example():
    # Meeus ch.25 coarse apparent solar longitude, 1992-10-13 TT:
    # https://pkg.go.dev/github.com/soniakeys/meeus/v3/solar
    # This tests gross agreement, not arcsecond accuracy of every graha.
    position, _ = swe.calc(swe.julday(1992, 10, 13, 0), swe.SUN, swe.FLG_SWIEPH)
    assert position[0] == pytest.approx(199 + 54 / 60 + 32 / 3600, abs=0.01)


def test_adapter_matches_direct_reference_calls():
    sky = calculate()
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    for position, body in zip(sky.positions, (swe.SUN, swe.MOON, swe.MARS, swe.MERCURY, swe.JUPITER, swe.VENUS, swe.SATURN, swe.MEAN_NODE)):
        reference, flags = swe.calc_ut(sky.julian_day_ut, body, swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED)
        assert flags & swe.FLG_SWIEPH
        assert position.longitude == pytest.approx(reference[0], abs=1e-10)
        assert position.speed == pytest.approx(reference[3], abs=1e-10)


def test_concurrent_ayanamsa_isolation():
    modes = list(Ayanamsa) * 10
    expected = {mode: calculate(mode).positions[0].longitude for mode in Ayanamsa}
    with ThreadPoolExecutor(max_workers=4) as pool:
        actual = list(pool.map(calculate, modes))
    assert len(set(expected.values())) == 3
    for mode, sky in zip(modes, actual):
        assert sky.positions[0].longitude == pytest.approx(expected[mode])


def test_timezone_dst_and_historical_offset():
    with pytest.raises(ValueError, match="does not exist"):
        resolve_local(datetime(2024, 3, 10, 2, 30), "America/New_York")
    with pytest.raises(ValueError, match="Ambiguous"):
        resolve_local(datetime(2024, 11, 3, 1, 30), "America/New_York")
    early = resolve_local(datetime(2024, 11, 3, 1, 30), "America/New_York", 0)
    late = resolve_local(datetime(2024, 11, 3, 1, 30), "America/New_York", 1)
    assert (late - early).total_seconds() == 3600
    assert resolve_local(datetime(1900, 1, 1, 12), "Asia/Kolkata").isoformat() == "1900-01-01T06:38:50+00:00"


@pytest.mark.parametrize("lon,sign,nak,pada", [(0, "Aries", "Ashwini", 1), (30, "Taurus", "Krittika", 2), (40/3, "Aries", "Bharani", 1), (360-1e-8, "Pisces", "Revati", 4), (360, "Aries", "Ashwini", 1)])
def test_boundaries(lon, sign, nak, pada):
    result = labels("Sun", lon, 0)
    assert (result["sign"], result["nakshatra"], result["pada"]) == (sign, nak, pada)


def test_dms_carry_and_dignity():
    assert dms(359.999999) == {"degrees": 0, "minutes": 0, "seconds": 0}
    assert labels("Sun", 190, 0)["dignity"] == "debilitated"
    assert labels("Rahu", 40, 0)["dignity"] == "not_assigned"


def test_mercury_motion_changes():
    before = calculate(instant=datetime(2024, 4, 1, tzinfo=UTC)).positions[3]
    after = calculate(instant=datetime(2024, 4, 3, tzinfo=UTC)).positions[3]
    assert before.speed > 0 > after.speed


def test_invalid_dates_and_api():
    client = TestClient(app)
    request = {"local_datetime": "1990-01-01T12:00:00", "timezone": "Asia/Kolkata", "latitude": 28.6139, "longitude": 77.209}
    result = client.post("/api/v1/planets/positions", json=request)
    assert result.status_code == 200, result.text
    assert len(result.json()["planets"]) == 9
    assert result.json()["utc"] == "1990-01-01T06:30:00+00:00"
    for override in ({"timezone": "No/Such_Zone"}, {"latitude": 90}, {"local_datetime": "1990-01-01T12:00:00Z"}, {"local_datetime": "1100-01-01T12:00:00"}):
        response = client.post("/api/v1/planets/positions", json=request | override)
        assert response.status_code == 422
        assert "error" in response.json()
    assert client.get("/api/v1/health").status_code == 200
    assert client.get("/openapi.json").status_code == 200


def test_refuses_fallback(monkeypatch):
    monkeypatch.setattr(swe, "calc_ut", lambda *args: ((0, 0, 1, 1, 0, 0), 0))
    with pytest.raises(RuntimeError, match="backend unavailable"):
        calculate()
