import os
import uuid

import pytest
from fastapi.testclient import TestClient

from app.core.errors import ConflictError
from app.main import app
from app.models.enums import Status
from app.providers.triage.rules import RuleBasedTriage
from app.services.triage_service import TriageService

client = TestClient(app)
database = pytest.mark.skipif(
    not os.getenv("DATABASE_URL"), reason="requires PostgreSQL"
)


@pytest.mark.parametrize(
    ("text", "category"),
    [
        ("Streetlight outside the library is broken", "streetlights"),
        ("Street lights out on Road 7", "streetlights"),
        ("Deep pothole on the street", "roads"),
        ("Blocked sewer near the street", "sanitation"),
        ("Burst pipe flooding the street", "water"),
        ("Power outage across the block", "electricity"),
    ],
)
def test_category(text, category):
    assert RuleBasedTriage().triage(text, "Market").category.value == category


def test_blank_fields_fail_before_persistence():
    response = client.post(
        "/api/complaints", json={"text": " " * 18, "location": "     "}
    )
    assert response.status_code == 400


def test_provider_recovery_does_not_replay_fallback():
    class Cache(dict):
        def set(self, key, value, ttl):
            self[key] = value

    service = TriageService("simulated", Cache(), "raise")
    args = ("Burst water pipe flooding the street", "Sector 11")
    assert service.triage(*args)[0].provider == "rules:fallback"
    service.provider = RuleBasedTriage()
    assert service.triage(*args)[0].provider == "rules"
    assert service.triage(*args)[0].provider == "rules"
    assert service.outcomes[-1]["cache_hit"] is True


@database
def test_contact_privacy_and_stale_updates():
    report = {
        "text": "  Street lights out near the library  ",
        "location": "  Sector 7  ",
        "reporter_contact": "example@example.test",
    }
    response = client.post("/api/complaints", json=report)
    assert response.status_code == 201
    data = response.json()
    assert "reporter_contact" not in data
    assert data["location"] == "Sector 7"
    url = "/api/complaints/" + data["id"]
    assert "reporter_contact" not in client.get(url).json()
    assert all(
        "reporter_contact" not in item
        for item in client.get("/api/complaints").json()["items"]
    )
    stale = app.state.repo.get(data["id"])
    assert (
        client.patch(url + "/status", json={"status": "in_progress"}).status_code == 200
    )
    with pytest.raises(ConflictError):
        app.state.status_service.update(stale, Status.rejected)
    assert client.get(url).json()["status"] == "in_progress"


@database
@pytest.mark.skipif(not os.getenv("REDIS_URL"), reason="requires Redis")
def test_stats_change_and_cache_refresh():
    initial = client.get("/api/stats").json()
    new = client.post(
        "/api/complaints",
        json={
            "text": "Burst water pipe at the main entrance " + str(uuid.uuid4()),
            "location": "Market",
        },
    ).json()
    first = client.get("/api/stats")
    assert first.headers["x-cache"] == "MISS"
    assert first.json()["total"] == initial["total"] + 1
    assert client.get("/api/stats").headers["x-cache"] == "HIT"
    url = f"/api/complaints/{new['id']}/status"
    for status in ["in_progress", "resolved"]:
        assert client.patch(url, json={"status": status}).status_code == 200
    updated = client.get("/api/stats")
    assert updated.headers["x-cache"] == "MISS"
    assert updated.json()["resolved"] == initial["resolved"] + 1
    assert client.patch(url, json={"status": "rejected"}).status_code == 409
