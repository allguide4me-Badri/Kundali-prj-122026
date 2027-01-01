"""Provider substitution tests; these do not assert astronomical accuracy."""
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.application.insights import InsightsService
from app.domain.models import Ayanamsa, EngineMetadata, RawPosition, Sky
from app.main import app, get_engine


class SyntheticProvider:
    # A provider need not be hashable for per-service schedule caching.
    __hash__ = None

    def __init__(self, saturn=10):
        self.saturn = saturn
        self.saturn_calls = 0
        self.calls = []

    @property
    def metadata(self):
        return EngineMetadata("Synthetic test provider", "test-only", ("urn:test:provider",))

    def calculate(self, instant, latitude, longitude, ayanamsa, nodes):
        self.calls.append("calculate")
        names = ("Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu")
        longitudes = (10, 40, 70, 100, 130, 160, self.saturn, 200, 20)
        return Sky(2451545, 24, 10,
                   tuple(RawPosition(n, lon, 0, 1, -0.05 if n in ("Rahu", "Ketu") else 1)
                         for n, lon in zip(names, longitudes)), "test-only")

    def luminaries_at(self, instant, ayanamsa):
        self.calls.append("luminaries")
        days = (instant - datetime(2026, 1, 1, tzinfo=timezone.utc)).total_seconds() / 86400
        return days % 360, (days * 13 + 40) % 360

    def solar_event(self, after, latitude, longitude, setting=False):
        self.calls.append("sunset" if setting else "sunrise")
        return after + timedelta(hours=18 if setting else 6)

    def saturn_at(self, instant, ayanamsa):
        self.saturn_calls += 1
        return self.saturn, 0.01


BASE = {"local_datetime": "2026-01-01T12:00:00", "timezone": "UTC",
        "latitude": 28.6, "longitude": 77.2}


def test_all_calculation_routes_use_the_injected_provider():
    provider = SyntheticProvider()
    app.dependency_overrides[get_engine] = lambda: provider
    try:
        with TestClient(app) as client:
            positions = client.post("/api/v1/planets/positions", json=BASE)
            assert positions.status_code == 200, positions.text
            assert positions.json()["engine"] == {"name": provider.metadata.name, "version": "test-only"}
            daily = client.post("/api/v1/daily", json=BASE)
            assert daily.status_code == 200, daily.text
            assert daily.json()["engine"]["name"] == provider.metadata.name
            assert daily.json()["sources"][0] == "urn:test:provider"
            insights = client.post("/api/v1/charts/insights", json=BASE | {"as_of": "2026-01-02"})
            assert insights.status_code == 200, insights.text
        assert provider.saturn_calls > 0
        assert {"calculate", "luminaries", "sunrise", "sunset"} <= set(provider.calls)
    finally:
        del app.dependency_overrides[get_engine]


def test_schedule_cache_is_bounded_and_isolated_between_providers():
    first, second = SyntheticProvider(10), SyntheticProvider(190)
    a, b = InsightsService(first), InsightsService(second)
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    end = start + timedelta(days=14)
    args = (Ayanamsa.LAHIRI, start, end)
    assert a.saturn_schedule(*args)[0]["sign"] == 0
    calls = first.saturn_calls
    a.saturn_schedule(*args)
    assert first.saturn_calls == calls
    assert b.saturn_schedule(*args)[0]["sign"] == 6
    for offset in range(12):
        a.saturn_schedule(Ayanamsa.LAHIRI, start + timedelta(days=offset), end + timedelta(days=offset))
    info = a.saturn_schedule.cache_info()
    assert info.maxsize == 8 and info.currsize == 8
