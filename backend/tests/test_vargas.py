import math
import pytest
from fastapi.testclient import TestClient
from app.domain.vargas import divisional_longitude
from app.main import app

# Explicit sign sequences (one-based); includes parity and modality cases.
@pytest.mark.parametrize("division,sign,expected", [
    (1, 12, [12]), (2, 1, [5, 4]), (2, 2, [4, 5]),
    (3, 12, [12, 4, 8]), (4, 11, [11, 2, 5, 8]),
    (5, 1, [1, 11, 9, 3, 7]), (5, 2, [2, 6, 12, 10, 8]),
    (6, 1, [1, 2, 3, 4, 5, 6]), (6, 2, [7, 8, 9, 10, 11, 12]),
    (7, 1, [1, 2, 3, 4, 5, 6, 7]), (7, 2, [8, 9, 10, 11, 12, 1, 2]),
    (8, 1, [1, 2, 3, 4, 5, 6, 7, 8]),
    (8, 2, [9, 10, 11, 12, 1, 2, 3, 4]),
    (8, 3, [5, 6, 7, 8, 9, 10, 11, 12]),
    (9, 1, [1, 2, 3, 4, 5, 6, 7, 8, 9]),
    (9, 2, [10, 11, 12, 1, 2, 3, 4, 5, 6]),
    (9, 3, [7, 8, 9, 10, 11, 12, 1, 2, 3]),
    (10, 1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
    (10, 2, [10, 11, 12, 1, 2, 3, 4, 5, 6, 7]),
    (11, 1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
    (11, 2, [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
    (11, 8, [6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4]),
    (12, 1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    (12, 8, [8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7]),
])
def test_reference_sequences(division, sign, expected):
    for part, target in enumerate(expected):
        base = (sign - 1) * 30 + part * 30 / division
        for offset, degree in [(1e-7, 1e-7 * division), (15 / division, 15), (30 / division - 1e-7, 30 - 1e-7 * division)]:
            actual = divisional_longitude(base + offset, division)
            assert int(actual / 30) + 1 == target
            assert actual % 30 == pytest.approx(degree, abs=1e-10)

@pytest.mark.parametrize("division", range(1, 13))
def test_normalization_and_full_zodiac_boundaries(division):
    for sign in range(12):
        for part in range(division):
            edge = sign * 30 + part * 30 / division
            before = divisional_longitude(edge - 1e-7, division)
            after = divisional_longitude(edge + 1e-7, division)
            assert 0 <= before < 360 and 0 <= after < 360
            assert before % 30 == pytest.approx(30, abs=2e-6)
            assert after % 30 == pytest.approx(0, abs=2e-6)
    assert divisional_longitude(360, division) == divisional_longitude(0, division)
    assert divisional_longitude(-10, division) == divisional_longitude(350, division)

@pytest.mark.parametrize("division", [0, 13, 1.5, True])
def test_rejects_unsupported_divisions(division):
    with pytest.raises(ValueError):
        divisional_longitude(10, division)

@pytest.mark.parametrize("longitude", [math.inf, -math.inf, math.nan])
def test_rejects_nonfinite_longitudes(longitude):
    with pytest.raises(ValueError):
        divisional_longitude(longitude, 9)

@pytest.mark.parametrize("ayanamsa", ["lahiri", "raman", "krishnamurti"])
@pytest.mark.parametrize("nodes", ["mean", "true"])
def test_api_all_charts_and_independent_houses(ayanamsa, nodes):
    response = TestClient(app).post("/api/v1/planets/positions", json={
        "local_datetime": "1990-01-01T12:00:00", "timezone": "Asia/Kolkata",
        "latitude": 28.6139, "longitude": 77.209, "ayanamsa": ayanamsa, "nodes": nodes})
    assert response.status_code == 200
    data = response.json()
    assert [c["division"] for c in data["charts"]] == list(range(1, 13))
    for chart in data["charts"]:
        assert len(chart["planets"]) == 9
        asc_sign = int(chart["ascendant_longitude"] / 30)
        for planet, natal in zip(chart["planets"], data["planets"]):
            assert planet["name"] == natal["name"]
            assert planet["house"] == (planet["sign_number"] - 1 - asc_sign) % 12 + 1
            if chart["division"] == 1:
                for key in planet:
                    assert planet[key] == natal[key]
    # Transform each node independently: even divisions need not preserve opposition.
    d9 = data["charts"][8]["planets"]
    assert (d9[-1]["longitude"] - d9[-2]["longitude"]) % 360 == pytest.approx(180)


# Published matched-longitude examples (not a birth-time/ephemeris comparison):
# https://developers.astrologics.in/reference/kundli/kundli-minor-vargas
@pytest.mark.parametrize("sign,degree,expected", [
    (5, 4.2734, [1, 1, 10]), (4, 26.3139, [8, 12, 8]),
    (1, 18.0955, [3, 4, 5]), (5, 23.6373, [3, 5, 3]),
    (4, 5.14, [2, 8, 2]), (9, 26.2724, [7, 6, 12]),
    (10, 13.4929, [12, 9, 4]),
])
def test_published_minor_varga_examples(sign, degree, expected):
    for division, target in zip((5, 6, 8), expected):
        assert int(divisional_longitude((sign - 1) * 30 + degree, division) / 30) + 1 == target

@pytest.mark.parametrize("division", range(1, 13))
def test_exact_edges_at_aries(division):
    for part in range(division):
        lon = part * 30 / division
        assert divisional_longitude(lon, division) % 30 == pytest.approx(0, abs=1e-12)


# P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach,
# sections 6.2.11 and 6.2.12 (Gemini 11 degrees; Scorpio 19 degrees).
@pytest.mark.parametrize("division,longitude,target", [
    (11, 71, 3), (11, 229, 12), (12, 71, 7), (12, 229, 3),
])
def test_published_d11_d12_examples(division, longitude, target):
    assert int(divisional_longitude(longitude, division) / 30) + 1 == target
