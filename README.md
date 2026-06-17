# PBA Sustainability Dashboard

Educate! M&E Performance Metrics — PBA Co-implementation with NESA  
**Coverage:** 30 districts · 965 schools · 3,749 teachers · 171,189 students  
**Stack:** FastAPI · React + Vite · Chart.js · Docker · GitHub Actions

---

## Quick Start

### Option A — Docker Compose (recommended)

```bash
git clone https://github.com/your-org/pba-dashboard.git
cd pba-dashboard

# Run ETL (place CSV in backend/data/raw/ first)
cd backend && python etl.py --input data/raw/PBA_Raw_data_2025_2026.csv && cd ..

docker-compose up --build
```

- Frontend: http://localhost:5173  
- API docs: http://localhost:8000/docs

### Option B — Manual

```bash
# Backend
cd backend
python -m venv venv && venv\Scripts\activate   # Windows
pip install -r requirements.txt
python etl.py --input data/raw/PBA_Raw_data_2025_2026.csv
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

### Option C — Static (no backend)

```bash
cp backend/data/*.json frontend/public/data/
cd frontend
VITE_STATIC_MODE=true npm run dev
```

---

## Refreshing Data

```bash
python etl.py --input data/raw/PBA_Raw_data_YYYY.csv
cd backend && pytest
# Commit the three JSON files; GitHub Actions deploys automatically
```

> ⚠ Never commit the raw CSV (`backend/data/raw/` is in `.gitignore`).

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /health | Liveness check |
| GET | /api/kpis | National KPIs + trends |
| GET | /api/districts | All 30 districts |
| GET | /api/districts/{name} | Single district |
| GET | /api/schools | All schools (filterable) |
| GET | /api/schools/attention | Red + Amber schools |
| GET | /api/schools/{id} | Single school |

---

## Key Data Stories

| Finding | Detail |
|---|---|
| ✅ Green rate improving | T1: 82% → T2: 89% → T3: 96%. 14pp gain. |
| 🔴 Joint visits collapsed | T3: 12% actual vs 35% target. Priority concern. |
| ⚠ SBT dipped in T3 | T1: 99% → T2: 98% → T3: 90%. Small but notable. |
| 🔴 West Province / Rutsiro lag | Red or Amber across all three terms. |

> ⚠ **Excluded:** "Does the school has projects time on time table" — denominator error in source CSV. Do not display until data team corrects source.

---

## RAG Thresholds

- **Green:** ≥ 70%
- **Amber:** 50–70%
- **Red:** < 50%

---

Built by Educate! M&E Performance Metrics Team — June 2026.
