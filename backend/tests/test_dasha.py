from datetime import datetime, timedelta, timezone
import math
import pytest
from fastapi.testclient import TestClient
from app.domain.dasha import LORDS, YEARS, YEAR_DAYS, vimshottari
from app.main import app

BIRTH = datetime(2000, 1, 1, 12, tzinfo=timezone.utc)
parse = datetime.fromisoformat

@pytest.mark.parametrize("nak", range(27))
def test_all_nakshatra_lords_and_half_balance(nak):
    result = vimshottari(BIRTH, (nak + 0.5) * 40 / 3)
    assert result["birth_lord"] == LORDS[nak % 9]
    assert result["balance_years"] == pytest.approx(YEARS[nak % 9] / 2)
    assert result["balance_days"] == pytest.approx(YEARS[nak % 9] * YEAR_DAYS / 2)
    assert parse(result["periods"][0]["start"]) < BIRTH

@pytest.mark.parametrize("nak", range(27))
def test_nakshatra_boundaries(nak):
    edge = nak * 40 / 3
    at = vimshottari(BIRTH, edge)
    assert at["birth_lord"] == LORDS[nak % 9]
    assert at["balance_years"] == pytest.approx(YEARS[nak % 9])
    assert vimshottari(BIRTH, edge - 1e-7)["birth_lord"] == LORDS[(nak - 1) % 9]
    assert vimshottari(BIRTH, edge + 1e-7)["birth_lord"] == LORDS[nak % 9]

@pytest.mark.parametrize("moon", [0, 6.666666666667, 40, 123.456, 359.999999])
def test_all_levels_partition_the_window_without_gaps(moon):
    result = vimshottari(BIRTH, moon)
    horizon = BIRTH + timedelta(days=120 * YEAR_DAYS)
    assert parse(result["coverage_end"]) == horizon
    def verify(periods, lo, hi, depth):
        assert parse(periods[0]["visible_start"]) == lo
        assert parse(periods[-1]["visible_end"]) == hi
        for i, p in enumerate(periods):
            start, end = parse(p["start"]), parse(p["end"])
            vs, ve = parse(p["visible_start"]), parse(p["visible_end"])
            assert start <= vs < ve <= end
            if i:
                assert periods[i-1]["visible_end"] == p["visible_start"]
            if depth:
                for child in p["subperiods"]:
                    ratio = YEARS[LORDS.index(child["lord"])] / 120
                    assert (parse(child["end"]) - parse(child["start"])).total_seconds() == pytest.approx((end-start).total_seconds() * ratio, abs=2e-6)
                verify(p["subperiods"], vs, ve, depth-1)
        return True
    verify(result["periods"], BIRTH, horizon, 2)


def test_full_period_order_and_durations():
    periods = vimshottari(BIRTH, 0)["periods"]
    assert len(periods) == 9
    assert [p["lord"] for p in periods] == list(LORDS)
    for p, years in zip(periods, YEARS):
        assert (parse(p["end"]) - parse(p["start"])).days == int(years * YEAR_DAYS)
        index = LORDS.index(p["lord"])
        assert [s["lord"] for s in p["subperiods"]] == [LORDS[(index+i)%9] for i in range(9)]


def test_partial_first_period_keeps_true_antardasha_anchor():
    result = vimshottari(BIRTH, 20)  # halfway through Bharani / Venus
    first = result["periods"][0]
    assert first["lord"] == "Venus"
    assert first["subperiods"][0]["lord"] == "Rahu"
    assert parse(first["subperiods"][0]["start"]) < BIRTH
    assert first["subperiods"][0]["visible_start"] == BIRTH.isoformat()
    assert len(result["periods"]) == 10


def test_published_matched_moon_fixture():
    # https://www.astronode.dev/tools/vimshottari-balance-calculator
    birth = parse("1993-07-04T03:57:11+00:00")
    result = vimshottari(birth, 260.539904220)
    assert result["birth_lord"] == "Venus"
    expected = parse("2002-09-11T20:45:08.875+00:00")
    assert abs((parse(result["periods"][0]["end"]) - expected).total_seconds()) < 1


def test_normalization_and_equivalent_timezones():
    assert vimshottari(BIRTH, 360) == vimshottari(BIRTH, 0)
    assert vimshottari(BIRTH, -1) == vimshottari(BIRTH, 359)
    assert vimshottari(BIRTH.astimezone(timezone(timedelta(hours=5.5))), 0) == vimshottari(BIRTH, 0)

@pytest.mark.parametrize("moon", [math.nan, math.inf, -math.inf])
def test_invalid_longitudes(moon):
    with pytest.raises(ValueError):
        vimshottari(BIRTH, moon)


def test_naive_birth_rejected():
    with pytest.raises(ValueError):
        vimshottari(BIRTH.replace(tzinfo=None), 0)

@pytest.mark.parametrize("date", ["1990-01-01T12:00:00", "2399-12-31T12:00:00"])
def test_api_dasha_integration(date):
    result = TestClient(app).post("/api/v1/planets/positions", json={"local_datetime": date, "timezone": "Asia/Kolkata", "latitude": 28.6139, "longitude": 77.209})
    assert result.status_code == 200, result.text
    data = result.json()
    assert data["timezone"] == "Asia/Kolkata"
    assert data["dasha"]["birth"] == data["utc"]
    assert data["dasha"]["birth_nakshatra"] == next(p["nakshatra"] for p in data["planets"] if p["name"] == "Moon")


@pytest.mark.parametrize("birth", [datetime(1200, 1, 1, tzinfo=timezone.utc), datetime(2399, 12, 31, tzinfo=timezone.utc)])
def test_dasha_domain_date_limits(birth):
    result = vimshottari(birth, 123.45)
    assert parse(result["coverage_start"]) == birth
    assert parse(result["coverage_end"]) == birth + timedelta(days=120 * YEAR_DAYS)
