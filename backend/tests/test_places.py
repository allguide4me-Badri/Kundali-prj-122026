import json
from pathlib import Path
from zoneinfo import ZoneInfo
import pytest
from fastapi.testclient import TestClient
from app.application.places import countries, metadata, normalize, search_places
from app.main import app


def test_country_catalog_and_place_counts():
    catalog=countries()
    assert len(catalog)>200
    assert len({c["code"] for c in catalog})==len(catalog)
    assert sum(c["places"] for c in catalog)==metadata()["places"]
    assert sum(c["places"]>0 for c in catalog)==metadata()["countries_with_places"]
    assert metadata()["places"]>200000


def test_default_place_matches_bundled_source():
    default=json.loads((Path(__file__).resolve().parents[2]/"frontend/lib/default-place.json").read_text(encoding="utf-8"))
    place=next(p for p in search_places("IN","New Delhi") if p["id"]==default["id"])
    for key in ("latitude","longitude","timezone","country_code","name"):
        assert place[key]==default[key]
    assert 28<place["latitude"]<29 and 77<place["longitude"]<78
    assert place["timezone"]=="Asia/Kolkata"

@pytest.mark.parametrize("country,query,expected,latitude,longitude,zone", [
    ("US","New York",5128581,(40,41),(-75,-73),"America/New_York"),
    ("AU","Sydney",2147714,(-34,-33),(151,152),"Australia/Sydney"),
    ("GB","London",2643743,(51,52),(-1,1),"Europe/London"),
    ("JP","Tokyo",1850147,(35,36),(139,140),"Asia/Tokyo"),
])
def test_real_city_coordinates_and_zones(country,query,expected,latitude,longitude,zone):
    results=search_places(country,query)
    assert all(p["country_code"]==country for p in results)
    place=next(p for p in results if p["id"]==expected)
    assert latitude[0]<place["latitude"]<latitude[1]
    assert longitude[0]<place["longitude"]<longitude[1]
    assert place["timezone"]==zone
    ZoneInfo(place["timezone"])
    assert "aliases" not in place and "_terms" not in place


def test_country_filter_prevents_same_name_cross_country_matches():
    india=search_places("IN","Delhi")
    usa=search_places("US","Delhi")
    assert india and usa
    assert all(p["country_code"]=="IN" for p in india)
    assert all(p["country_code"]=="US" for p in usa)
    assert not ({p["id"] for p in india}&{p["id"] for p in usa})


def test_duplicate_names_are_not_silently_picked():
    places=search_places("US","Springfield")
    assert len(places)>1
    assert len({(p["region"],p["district"]) for p in places})>1


def test_alias_accents_and_devanagari_are_searchable():
    assert normalize("Sao Paulo")==normalize("S\u00e3o Paulo")
    assert normalize("\u0926\u093f\u0932\u094d\u0932\u0940")!=""
    result=search_places("IN","\u0928\u0908 \u0926\u093f\u0932\u094d\u0932\u0940")
    assert any(p["id"]==1261481 for p in result)
    assert next(p for p in result if p["id"]==1261481)["name_hi"]

@pytest.mark.parametrize("country,query", [("ZZ","Delhi"),("../IN","Delhi"),("IN","a"),("IN","   "),("IN","a"*81)])
def test_invalid_lookup_parameters(country,query):
    with pytest.raises(ValueError):search_places(country,query)


def test_missing_place_is_empty_not_a_guessed_location():
    assert search_places("IN","zzzzzzzzzzzzzzzzzz")==[]


def test_api_lookup_and_calculation_share_lat_lon_and_historical_zone():
    client=TestClient(app)
    response=client.get('/api/v1/places/search',params={"country":"US","q":"New York"})
    assert response.status_code==200,response.text
    place=next(p for p in response.json()["results"] if p["id"]==5128581)
    body={"local_datetime":"2024-11-03T01:30:00","timezone":place["timezone"],"latitude":place["latitude"],"longitude":place["longitude"]}
    ambiguous=client.post('/api/v1/planets/positions',json=body)
    assert ambiguous.status_code==422
    earlier=client.post('/api/v1/planets/positions',json={**body,"fold":0})
    later=client.post('/api/v1/planets/positions',json={**body,"fold":1})
    assert earlier.status_code==200 and later.status_code==200
    assert earlier.json()["utc"]=="2024-11-03T05:30:00+00:00"
    assert later.json()["utc"]=="2024-11-03T06:30:00+00:00"


def test_api_catalog_and_validation():
    client=TestClient(app)
    assert client.get('/api/v1/places/countries').status_code==200
    for params in ({"country":"../IN","q":"Delhi"},{"country":"IN","q":"a"},{"country":"XX","q":"Delhi"},{"country":"IN","q":"Delhi","limit":100}):
        response=client.get('/api/v1/places/search',params=params)
        assert response.status_code==422,response.text
