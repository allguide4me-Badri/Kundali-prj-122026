from datetime import datetime, timedelta, timezone
import pytest
from fastapi.testclient import TestClient
from app.domain.vedic import labels
from app.domain.insights import chart_patterns, planet_profiles
from app.domain.saturn import scan_saturn, sade_sati
from app.domain.models import Ayanamsa
from app.infrastructure.swiss import SwissEphemeris
from app.application.insights import shift_year
from app.main import app

UTC = timezone.utc
T = datetime(2025, 1, 1, tzinfo=UTC)
NAMES = ("Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu")


def planets(longitudes):
    return [{"name": name, "longitude": lon, "daily_speed": 1, "motion": "direct", **labels(name, lon, 0)} for name, lon in zip(NAMES, longitudes)]

@pytest.mark.parametrize("house", range(1,13))
def test_manglik_all_houses_and_second_house_variant(house):
    ps=planets([10, 40, (house-1)*30+5, 70, 100, 130, 160, 200, 20])
    six=chart_patterns(ps, 0, True)["manglik"]
    five=chart_patterns(ps, 0, False)["manglik"]
    assert six["anchors"][0] == {"reference":"Ascendant", "mars_house":house, "matched":house in (1,2,4,7,8,12)}
    assert five["anchors"][0]["matched"] == (house in (1,4,7,8,12))
    assert six["anchors"][1]["mars_house"] == (house-2)%12+1
    assert six["anchors"][2]["mars_house"] == (house-5)%12+1

@pytest.mark.parametrize("offset", [0, 90, 300])
def test_kala_sarpa_wrap_and_degree_arcs(offset):
    ps=planets([(offset+v)%360 for v in (5,20,40,60,80,100,160,0,180)])
    assert chart_patterns(ps,0)["kala_sarpa"]["status"] == "Pattern detected"
    ps[0]["longitude"]=(offset+190)%360
    assert chart_patterns(ps,0)["kala_sarpa"]["status"] == "Not detected"
    ps[0]["longitude"]=offset%360
    assert chart_patterns(ps,0)["kala_sarpa"]["status"] == "Boundary-sensitive"


def test_kala_sarpa_other_half_and_split_with_boundary():
    ps=planets([185,200,220,240,260,280,340,0,180])
    assert chart_patterns(ps,0)["kala_sarpa"]["status"] == "Pattern detected"
    ps[0]["longitude"]=0
    ps[1]["longitude"]=50
    assert chart_patterns(ps,0)["kala_sarpa"]["status"] == "Not detected"

@pytest.mark.parametrize("jupiter_sign", range(12))
def test_supportive_pattern_is_only_kendra_condition(jupiter_sign):
    ps=planets([5,5,65,95,jupiter_sign*30+5,155,185,215,35])
    result=chart_patterns(ps,0)["supportive_pattern"]
    assert (result["status"]=="Basic pattern detected") == (jupiter_sign+1 in (1,4,7,10))
    assert "not evaluated" in result["limitation"]

@pytest.mark.parametrize("moon,phase", [(0,"New Moon boundary"),(90,"Waxing"),(180,"Full Moon boundary"),(270,"Waning")])
def test_profiles_include_nakshatra_lord_and_moon_phase(moon,phase):
    ps=planets([0,moon,40,70,100,130,160,190,10])
    profiles=planet_profiles(ps)
    assert len(profiles)==9
    assert profiles[1]["moon_phase"]==phase
    if phase == "Waxing": assert "benefic" in profiles[1]["nature"]
    elif phase == "Waning": assert "malefic" in profiles[1]["nature"]
    else: assert "not assigned" in profiles[1]["nature"]
    assert profiles[0]["nakshatra_lord"]=="Ketu"
    assert all(p["evidence"] and p["optional_practice"] for p in profiles)


def test_direct_wrap_ingress_and_precision():
    def at(t):
        days=(t-T).total_seconds()/86400
        return ((359.8+0.1*days)%360, .1)
    intervals=scan_saturn(at,T,T+timedelta(days=7))
    assert [p["sign"] for p in intervals]==[11,0]
    assert abs((intervals[0]["end"]-(T+timedelta(days=2))).total_seconds())<=30
    assert intervals[0]["end"]==intervals[1]["start"]


def test_retrograde_double_crossing_inside_one_week():
    def at(t):
        d=(t-T).total_seconds()/86400
        return 29.95+.02*(d-3)**2, .04*(d-3)
    intervals=scan_saturn(at,T,T+timedelta(days=7))
    assert [p["sign"] for p in intervals]==[1,0,1]
    assert intervals[0]["end"] < T+timedelta(days=3) < intervals[1]["end"]


def test_station_without_sign_crossing_does_not_create_event():
    def at(t):
        d=(t-T).total_seconds()/86400
        return 35+.02*(d-3)**2,.04*(d-3)
    intervals=scan_saturn(at,T,T+timedelta(days=7))
    assert len(intervals)==1

@pytest.mark.parametrize("moon", range(12))
@pytest.mark.parametrize("relative,phase", [(11,"Rising"),(0,"Peak"),(1,"Setting"),(2,None),(3,None),(7,None)])
def test_all_sade_sati_moon_signs_and_dhaiya(moon,relative,phase):
    sign=(moon+relative)%12
    result=sade_sati([{"start":T,"end":T+timedelta(days=7),"sign":sign}],moon,T+timedelta(days=1))
    assert result["active"]==(phase is not None)
    assert result["phase"]==phase
    assert result["dhaiya_active"]==(relative in (3,7))
    if phase:
        assert not result["cycles"][0]["start_complete"]
        assert not result["cycles"][0]["end_complete"]


def test_retrograde_pause_is_shown_and_not_marked_active():
    def interval(a,b,sign): return {"start":T+timedelta(days=a),"end":T+timedelta(days=b),"sign":sign}
    intervals=[interval(0,10,9), interval(10,20,10), interval(20,30,9), interval(30,40,10), interval(40,50,11), interval(50,60,0), interval(60,1000,1)]
    result=sade_sati(intervals,11,T+timedelta(days=25))
    assert not result["active"]
    assert len(result["cycles"])==1
    cycle=result["current_or_next_cycle"]
    assert cycle["start"]==T+timedelta(days=10)
    assert cycle["end"]==T+timedelta(days=60)
    assert result["next_active_window"]["start"]==T+timedelta(days=30)
    assert cycle["start_complete"] and cycle["end_complete"]


def test_saturn_adapter_matches_full_sky_for_each_ayanamsa():
    engine=SwissEphemeris()
    for mode in Ayanamsa:
        lon,speed=engine.saturn_at(T,mode)
        sky=engine.calculate(T,28.6139,77.209,mode,"mean")
        saturn=next(p for p in sky.positions if p.name=="Saturn")
        assert lon==pytest.approx(saturn.longitude,abs=1e-10)
        assert speed==pytest.approx(saturn.speed,abs=1e-10)


def test_real_saturn_2025_ingress_matches_published_calendar_day():
    engine=SwissEphemeris()
    start=datetime(2025,3,28,tzinfo=UTC)
    intervals=scan_saturn(lambda t:engine.saturn_at(t,Ayanamsa.LAHIRI),start,start+timedelta(days=4))
    assert [p["sign"] for p in intervals]==[10,11]
    # Drik Panchang: 29 March 2025, 23:01 IST. Day-level independent check.
    published=datetime(2025,3,29,17,31,tzinfo=UTC)
    assert abs((intervals[0]["end"]-published).total_seconds())<86400
    boundary=intervals[0]["end"]
    assert int(engine.saturn_at(boundary-timedelta(seconds=31),Ayanamsa.LAHIRI)[0]/30)==10
    assert int(engine.saturn_at(boundary,Ayanamsa.LAHIRI)[0]/30)==11


def test_leap_year_anniversary():
    assert shift_year(datetime(2024,2,29,tzinfo=UTC),1).day==28


REQUEST={"local_datetime":"1990-01-01T12:00:00","timezone":"Asia/Kolkata","latitude":28.6139,"longitude":77.209,"as_of":"2026-12-30"}


def test_report_api_has_eight_intervals_and_evidence():
    response=TestClient(app).post('/api/v1/charts/insights',json=REQUEST)
    assert response.status_code==200,response.text
    report=response.json()
    assert [y["kind"] for y in report["timeline"]]==["review"]*5+["outlook"]*3
    assert len(report["planets"])==9
    assert report["sade_sati"]["natal_moon_sign"]=="Aquarius"
    assert report["sade_sati"]["active"]
    assert report["sade_sati"]["phase"]=="Setting"
    assert all(y["segments"] and y["evidence"] for y in report["timeline"])
    assert report["patterns"]["manglik"]["matched_houses"]==[1,2,4,7,8,12]
    assert report["events"]==sorted(report["events"],key=lambda e:e["at"])
    for a,b in zip(report["timeline"],report["timeline"][1:]): assert a["end"]==b["start"]
    for year in report["timeline"]:
        for segment in year["segments"]:
            assert year["start"]<=segment["start"]<segment["end"]<=year["end"]

@pytest.mark.parametrize("override", [{"as_of":"1200-01-01"},{"as_of":"2360-01-01"},{"local_datetime":"2030-01-01T12:00:00"},{"timezone":"Bad/Zone"}])
def test_invalid_reference_and_birth(override):
    response=TestClient(app).post('/api/v1/charts/insights',json={**REQUEST,**override})
    assert response.status_code==422
    assert "error" in response.json()


def test_before_birth_review_is_not_given_an_invented_prediction():
    result=TestClient(app).post('/api/v1/charts/insights',json={**REQUEST,"local_datetime":"2026-01-01T12:00:00","manglik_include_second":False}).json()
    assert result["timeline"][0]["status"]=="Before birth"
    assert result["timeline"][0]["segments"]==[]
    assert "traditional_theme" not in result["timeline"][0]
    assert result["patterns"]["manglik"]["matched_houses"]==[1,4,7,8,12]


@pytest.mark.parametrize("mode", list(Ayanamsa))
def test_report_saturn_ayanamsa_matches_reference_position(mode):
    result=TestClient(app).post('/api/v1/charts/insights',json={**REQUEST,"ayanamsa":mode}).json()
    longitude,_=SwissEphemeris().saturn_at(datetime(2026,12,30,12,tzinfo=UTC),mode)
    assert result["sade_sati"]["saturn_sign_number"]==int(longitude/30)+1
    assert result["ayanamsa"]==mode


def test_absent_supportive_pattern_does_not_invent_an_effect():
    ps=planets([5,5,65,95,35,155,185,215,35])
    result=chart_patterns(ps,0)["supportive_pattern"]
    assert result["status"]=="Not detected"
    assert "does not attribute an effect" in result["focus"]


def test_partial_birth_year_has_coverage_note():
    result=TestClient(app).post('/api/v1/charts/insights',json={**REQUEST,"local_datetime":"2026-01-01T12:00:00"}).json()
    assert "coverage_note" in result["timeline"][4]
