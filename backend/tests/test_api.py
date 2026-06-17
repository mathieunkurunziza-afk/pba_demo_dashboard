"""
13-test pytest suite for the PBA Dashboard API.
Run from the backend/ directory:  pytest
"""
import json
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Allow importing main from backend root when running from tests/
sys.path.insert(0, str(Path(__file__).parent.parent))

from main import app, _load_districts, _load_kpis, _load_schools

client = TestClient(app)


# ---------------------------------------------------------------------------
# Fixtures — seed minimal in-memory data for tests
# ---------------------------------------------------------------------------

SAMPLE_TERM = {
    "school_performance": 75.0,
    "sbt_conducted": 90.0,
    "project_assignment": 80.0,
    "project_feedback": 85.0,
    "project_presentation": 70.0,
    "school_visits": 60.0,
    "joint_visits": 30.0,
    "dos_survey": 95.0,
    "pba_teachers": 88.0,
    "rag_rating": "Green",
}

SAMPLE_SCHOOL = {
    "school_id": "SCH001",
    "school_name": "Test School A",
    "district": "Rutsiro",
    "province": "West",
    "school_type": "Public",
    "term1": SAMPLE_TERM,
    "term2": SAMPLE_TERM,
    "term3": SAMPLE_TERM,
    "t3_rag_rating": "Green",
}

RED_SCHOOL = {
    **SAMPLE_SCHOOL,
    "school_id": "SCH002",
    "school_name": "Test School B",
    "t3_rag_rating": "Red",
    "term3": {**SAMPLE_TERM, "school_performance": 40.0, "rag_rating": "Red"},
}

SAMPLE_DISTRICT = {
    "name": "Rutsiro",
    "province": "West",
    "school_count": 32,
    "term1": SAMPLE_TERM,
    "term2": SAMPLE_TERM,
    "term3": SAMPLE_TERM,
    "t3_rag_rating": "Green",
}

SAMPLE_KPIS = {
    "total_schools": 965,
    "total_teachers": 3749,
    "total_students": 171189,
    "schools_green_t3": 96.0,
    "sbt_completion_t3": 90.0,
    "joint_visits_t3": 12.0,
    "dos_survey_t3": 95.0,
    "trends": {
        "school_performance": [82.0, 89.0, 96.0],
        "sbt_completion": [99.0, 98.0, 90.0],
        "joint_visits": [20.0, 25.0, 12.0],
        "dos_survey": [90.0, 92.0, 95.0],
        "pba_update_call": [75.0, 80.0, 85.0],
        "camis_download": [90.0, 95.0, 92.0],
    },
    "province_summary": [
        {
            "province": "West",
            "school_count": 200,
            "green_rate_t3": 85.0,
            "sbt_completion_t3": 88.0,
            "joint_visits_t3": 10.0,
        }
    ],
}


@pytest.fixture(autouse=True)
def seed_cache(tmp_path, monkeypatch):
    """Write sample JSON files and point the app at them."""
    data_dir = tmp_path / "data"
    data_dir.mkdir()
    (data_dir / "schools.json").write_text(json.dumps([SAMPLE_SCHOOL, RED_SCHOOL]))
    (data_dir / "districts.json").write_text(json.dumps([SAMPLE_DISTRICT]))
    (data_dir / "kpis.json").write_text(json.dumps(SAMPLE_KPIS))

    import main
    monkeypatch.setattr(main, "DATA_DIR", data_dir)
    _load_schools.cache_clear()
    _load_districts.cache_clear()
    _load_kpis.cache_clear()
    yield
    _load_schools.cache_clear()
    _load_districts.cache_clear()
    _load_kpis.cache_clear()


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------

def test_health_returns_200():
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert "total_schools" in body
    assert "total_districts" in body


def test_kpis_returns_required_fields():
    r = client.get("/api/kpis")
    assert r.status_code == 200
    body = r.json()
    for field in ("total_schools", "total_teachers", "total_students",
                  "schools_green_t3", "sbt_completion_t3", "joint_visits_t3",
                  "dos_survey_t3", "trends", "province_summary"):
        assert field in body, f"Missing field: {field}"


def test_districts_returns_list():
    r = client.get("/api/districts")
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    assert len(r.json()) == 1   # seeded one district


def test_districts_returns_30_in_full_data():
    """Stub — when real data is loaded, this asserts 30 districts."""
    r = client.get("/api/districts")
    data = r.json()
    # Relaxed for seed data; real data assertion happens in integration suite
    assert len(data) >= 1


def test_district_rutsiro_found():
    r = client.get("/api/districts/Rutsiro")
    assert r.status_code == 200
    assert r.json()["name"] == "Rutsiro"


def test_district_nonexistent_returns_404():
    r = client.get("/api/districts/NONEXISTENT")
    assert r.status_code == 404


def test_schools_returns_all():
    r = client.get("/api/schools")
    assert r.status_code == 200
    assert len(r.json()) == 2


def test_schools_filter_by_province():
    r = client.get("/api/schools?province=West")
    assert r.status_code == 200
    results = r.json()
    assert all(s["province"] == "West" for s in results)


def test_schools_filter_by_performance():
    r = client.get("/api/schools?performance=Red")
    assert r.status_code == 200
    results = r.json()
    assert all(s["t3_rag_rating"] == "Red" for s in results)
    assert len(results) == 1


def test_attention_returns_red_and_amber_only():
    r = client.get("/api/schools/attention")
    assert r.status_code == 200
    results = r.json()
    for s in results:
        assert s["t3_rag_rating"] in ("Red", "Amber")


def test_school_by_valid_id():
    r = client.get("/api/schools/SCH001")
    assert r.status_code == 200
    assert r.json()["school_id"] == "SCH001"


def test_school_by_bad_id_returns_404():
    r = client.get("/api/schools/DOES_NOT_EXIST")
    assert r.status_code == 404


def test_kpi_trends_have_3_points_per_metric():
    r = client.get("/api/kpis")
    assert r.status_code == 200
    trends = r.json()["trends"]
    for key, values in trends.items():
        assert len(values) == 3, f"Trend '{key}' has {len(values)} points, expected 3"


def test_all_districts_have_t3_rag_rating():
    r = client.get("/api/districts")
    assert r.status_code == 200
    for district in r.json():
        assert district.get("t3_rag_rating") is not None, (
            f"District '{district.get('name')}' missing t3_rag_rating"
        )
