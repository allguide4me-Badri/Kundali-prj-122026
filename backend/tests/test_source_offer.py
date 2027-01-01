from fastapi.testclient import TestClient
from app.main import app


def test_source_endpoint_and_api_headers_match_the_release_commit(monkeypatch):
    revision = "a" * 40
    monkeypatch.setenv("SOURCE_REVISION", revision)
    client = TestClient(app)
    response = client.get("/api/v1/source")
    assert response.status_code == 200
    assert response.json()["license"] == "AGPL-3.0-only"
    assert response.json()["revision"] == revision
    assert response.json()["source_url"].endswith("/tree/" + revision)
    assert client.get("/api/v1/health").headers["X-Source-Code"] == response.json()["source_url"]
    assert client.get("/openapi.json").json()["info"]["license"]["identifier"] == "AGPL-3.0-only"


def test_release_source_does_not_echo_private_environment_values(monkeypatch):
    monkeypatch.setenv("SOURCE_REVISION", "b" * 40)
    monkeypatch.setenv("PRIVATE_SOURCE_TEST_VALUE", "unpublished-private-fixture")
    response = TestClient(app).get("/api/v1/source")
    assert response.status_code == 200
    assert "unpublished-private-fixture" not in response.text


def test_render_release_requires_a_valid_commit_identifier(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.delenv("SOURCE_REVISION", raising=False)
    monkeypatch.delenv("RENDER_GIT_COMMIT", raising=False)
    client = TestClient(app)
    assert client.get("/api/v1/source").status_code == 503
    monkeypatch.setenv("RENDER_GIT_COMMIT", "invalid-ref")
    response = client.get("/api/v1/source")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "source_unavailable"
