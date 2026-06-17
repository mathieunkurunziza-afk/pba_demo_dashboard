import json
import os
from functools import lru_cache
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from models import DistrictRecord, HealthResponse, KPIResponse, SchoolRecord

app = FastAPI(title="PBA Sustainability Dashboard API", version="1.0.0")

DATA_DIR = Path(os.getenv("DATA_DIR", "data"))
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Data loaders — each file is read once and held in memory
# ---------------------------------------------------------------------------

@lru_cache(maxsize=1)
def _load_schools() -> list[dict]:
    path = DATA_DIR / "schools.json"
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _load_districts() -> list[dict]:
    path = DATA_DIR / "districts.json"
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _load_kpis() -> dict:
    path = DATA_DIR / "kpis.json"
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health", response_model=HealthResponse)
def health():
    schools = _load_schools()
    districts = _load_districts()
    return HealthResponse(
        status="ok",
        total_schools=len(schools),
        total_districts=len(districts),
    )


@app.get("/api/kpis", response_model=KPIResponse)
def get_kpis():
    data = _load_kpis()
    if not data:
        raise HTTPException(status_code=503, detail="KPI data not available — run ETL first")
    return data


@app.get("/api/districts", response_model=list[DistrictRecord])
def get_districts(
    province: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("t3_rag_rating"),
    order: Optional[str] = Query("asc"),
):
    districts = _load_districts()
    if province:
        districts = [d for d in districts if d.get("province", "").lower() == province.lower()]

    reverse = order == "desc"
    if sort_by == "name":
        districts = sorted(districts, key=lambda d: d.get("name", ""), reverse=reverse)
    elif sort_by == "school_count":
        districts = sorted(districts, key=lambda d: d.get("school_count", 0), reverse=reverse)
    elif sort_by == "green_rate":
        districts = sorted(
            districts,
            key=lambda d: (d.get("term3") or {}).get("school_performance") or 0,
            reverse=reverse,
        )
    else:
        # Default: sort worst-first by T3 school_performance
        districts = sorted(
            districts,
            key=lambda d: (d.get("term3") or {}).get("school_performance") or 0,
            reverse=False,
        )

    return districts


@app.get("/api/districts/{name}", response_model=DistrictRecord)
def get_district(name: str):
    districts = _load_districts()
    match = next((d for d in districts if d.get("name", "").lower() == name.lower()), None)
    if not match:
        raise HTTPException(status_code=404, detail=f"District '{name}' not found")
    return match


@app.get("/api/schools", response_model=list[SchoolRecord])
def get_schools(
    province: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    performance: Optional[str] = Query(None),
    school_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    schools = _load_schools()

    if province:
        schools = [s for s in schools if s.get("province", "").lower() == province.lower()]
    if district:
        schools = [s for s in schools if s.get("district", "").lower() == district.lower()]
    if performance:
        schools = [s for s in schools if s.get("t3_rag_rating", "").lower() == performance.lower()]
    if school_type:
        schools = [s for s in schools if s.get("school_type", "").lower() == school_type.lower()]
    if search:
        query = search.lower()
        schools = [s for s in schools if query in s.get("school_name", "").lower()]

    return schools


@app.get("/api/schools/attention", response_model=list[SchoolRecord])
def get_schools_attention():
    schools = _load_schools()
    return [s for s in schools if s.get("t3_rag_rating") in ("Red", "Amber")]


@app.get("/api/schools/{id}", response_model=SchoolRecord)
def get_school(id: str):
    schools = _load_schools()
    match = next((s for s in schools if s.get("school_id") == id), None)
    if not match:
        raise HTTPException(status_code=404, detail=f"School '{id}' not found")
    return match
