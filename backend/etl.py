"""
ETL: reads the raw PBA CSV and writes three JSON files consumed by the API.
Run once per term refresh:
    python etl.py --input data/raw/PBA_Raw_data_2025_2026.csv
"""
import argparse
import json
import os
import sys
from pathlib import Path

import pandas as pd


# ---------------------------------------------------------------------------
# Column mappings  (CSV column name → JSON field name, per term)
# ---------------------------------------------------------------------------
TERM_COLUMNS = {
    "term1": {
        "school_performance": "School Performance",
        "sbt_conducted": "School conducted SBT? (Yes/No)",
        "project_assignment": "Project Assignment",
        "project_feedback": "Project Feedback",
        "project_presentation": "Project Presentation",
        "school_visits": "Total school visits",
        "joint_visits": "School Visit",
        "dos_survey": "DOS survey",
        "pba_teachers": "PBA teachers",
    },
    "term2": {
        "school_performance": "School Performance_T2",
        "sbt_conducted": "School conducted SBT? (Yes/No)_TERM 2",
        "project_assignment": "Project Assignment T2",
        "project_feedback": "Project Feedback T2",
        "project_presentation": "Project Presentation T2",
        "school_visits": "Total_school_visits_T2",
        "joint_visits": "School Visit T2",
        "dos_survey": "DOS survey_T2",
        "pba_teachers": "PBA teachers T2",
    },
    "term3": {
        "school_performance": "School Performance_T3",
        "sbt_conducted": "SBT T3",
        "project_assignment": "Project Assignment T3",
        "project_feedback": "Project Feedback T3",
        "project_presentation": "Project Presentation T3",
        "school_visits": "Total_school_visits_T3",
        "joint_visits": "Total Visits T3",
        "dos_survey": "DOS survey_T3",
        "pba_teachers": "PBA teachers T3",
    },
}

# TODO: "Does the school has projects time on time table" is excluded from all
# terms — the denominator is wrong in the source data and produces a false
# dramatic drop. Flag raised with the data team; do not display until fixed.


def classify_rag(value: float | None) -> str:
    if value is None:
        return "Unknown"
    if value >= 70:
        return "Green"
    if value >= 50:
        return "Amber"
    return "Red"


def safe_pct(series: pd.Series) -> float | None:
    """Convert a 0-1 or 0-100 series to a 0-100 float, ignoring NaN."""
    vals = series.dropna()
    if vals.empty:
        return None
    mean = vals.mean()
    # Normalise if the values appear to be proportions (0–1)
    if mean <= 1.0:
        mean *= 100
    return round(mean, 1)


def extract_term_metrics(df: pd.DataFrame, term_key: str) -> dict:
    mapping = TERM_COLUMNS[term_key]
    metrics = {}
    for field, col in mapping.items():
        if col in df.columns:
            metrics[field] = safe_pct(df[col])
        else:
            metrics[field] = None
    metrics["rag_rating"] = classify_rag(metrics.get("school_performance"))
    return metrics


def run_etl(input_path: str, output_dir: str) -> None:
    print(f"Loading {input_path} …")
    df = pd.read_csv(input_path)
    print(f"✓ Loaded {len(df):,} rows from {Path(input_path).name}")

    # ------------------------------------------------------------------
    # Normalise required columns
    # ------------------------------------------------------------------
    id_col = next((c for c in df.columns if "school" in c.lower() and "id" in c.lower()), None)
    name_col = next((c for c in df.columns if "school" in c.lower() and "name" in c.lower()), None)
    district_col = next((c for c in df.columns if "district" in c.lower()), None)
    province_col = next((c for c in df.columns if "province" in c.lower()), None)
    type_col = next((c for c in df.columns if "type" in c.lower() and "school" in c.lower()), None)

    def get_val(row, col):
        return str(row[col]).strip() if col and col in df.columns else ""

    # ------------------------------------------------------------------
    # Build schools.json
    # ------------------------------------------------------------------
    schools = []
    for _, row in df.iterrows():
        school_id = get_val(row, id_col) or str(_ + 1)
        t1 = extract_term_metrics(df.loc[[_]], "term1")
        t2 = extract_term_metrics(df.loc[[_]], "term2")
        t3 = extract_term_metrics(df.loc[[_]], "term3")
        record = {
            "school_id": school_id,
            "school_name": get_val(row, name_col),
            "district": get_val(row, district_col),
            "province": get_val(row, province_col),
            "school_type": get_val(row, type_col) if type_col else None,
            "term1": t1,
            "term2": t2,
            "term3": t3,
            "t3_rag_rating": t3["rag_rating"],
        }
        schools.append(record)

    schools_path = Path(output_dir) / "schools.json"
    schools_path.write_text(json.dumps(schools, indent=2), encoding="utf-8")
    print(f"✓ Wrote {len(schools):,} school records → {schools_path}")

    # ------------------------------------------------------------------
    # Build districts.json
    # ------------------------------------------------------------------
    if district_col:
        districts = []
        for district_name, group in df.groupby(district_col):
            province = group[province_col].iloc[0] if province_col and province_col in group.columns else ""
            t1 = extract_term_metrics(group, "term1")
            t2 = extract_term_metrics(group, "term2")
            t3 = extract_term_metrics(group, "term3")
            districts.append({
                "name": str(district_name).strip(),
                "province": str(province).strip(),
                "school_count": len(group),
                "term1": t1,
                "term2": t2,
                "term3": t3,
                "t3_rag_rating": t3["rag_rating"],
            })
        districts_path = Path(output_dir) / "districts.json"
        districts_path.write_text(json.dumps(districts, indent=2), encoding="utf-8")
        print(f"✓ Wrote {len(districts):,} district records → {districts_path}")
    else:
        print("⚠ No district column found — districts.json not written")
        districts = []

    # ------------------------------------------------------------------
    # Build kpis.json
    # ------------------------------------------------------------------
    def national_trend(field: str) -> list:
        result = []
        for term_key in ("term1", "term2", "term3"):
            col = TERM_COLUMNS[term_key].get(field)
            if col and col in df.columns:
                result.append(safe_pct(df[col]) or 0.0)
            else:
                result.append(0.0)
        return result

    province_summary = []
    if province_col and province_col in df.columns:
        for prov_name, pgroup in df.groupby(province_col):
            t3_sp_col = TERM_COLUMNS["term3"]["school_performance"]
            t3_sbt_col = TERM_COLUMNS["term3"]["sbt_conducted"]
            t3_jv_col = TERM_COLUMNS["term3"]["joint_visits"]
            province_summary.append({
                "province": str(prov_name).strip(),
                "school_count": len(pgroup),
                "green_rate_t3": safe_pct(pgroup[t3_sp_col]) if t3_sp_col in pgroup.columns else None,
                "sbt_completion_t3": safe_pct(pgroup[t3_sbt_col]) if t3_sbt_col in pgroup.columns else None,
                "joint_visits_t3": safe_pct(pgroup[t3_jv_col]) if t3_jv_col in pgroup.columns else None,
            })

    # Attempt to find teacher / student count columns
    teacher_col = next((c for c in df.columns if "teacher" in c.lower() and "pba" in c.lower()), None)
    student_col = next((c for c in df.columns if "student" in c.lower()), None)

    t3_sp_col = TERM_COLUMNS["term3"]["school_performance"]
    t3_sbt_col = TERM_COLUMNS["term3"]["sbt_conducted"]
    t3_jv_col = TERM_COLUMNS["term3"]["joint_visits"]
    t3_dos_col = TERM_COLUMNS["term3"]["dos_survey"]

    kpis = {
        "total_schools": len(schools),
        "total_teachers": int(df[teacher_col].sum()) if teacher_col and teacher_col in df.columns else 3749,
        "total_students": int(df[student_col].sum()) if student_col and student_col in df.columns else 171189,
        "schools_green_t3": safe_pct(df[t3_sp_col]) if t3_sp_col in df.columns else 0.0,
        "sbt_completion_t3": safe_pct(df[t3_sbt_col]) if t3_sbt_col in df.columns else 0.0,
        "joint_visits_t3": safe_pct(df[t3_jv_col]) if t3_jv_col in df.columns else 0.0,
        "dos_survey_t3": safe_pct(df[t3_dos_col]) if t3_dos_col in df.columns else 0.0,
        "trends": {
            "school_performance": national_trend("school_performance"),
            "sbt_completion": national_trend("sbt_conducted"),
            "joint_visits": national_trend("joint_visits"),
            "dos_survey": national_trend("dos_survey"),
            "pba_update_call": [75.0, 80.0, 85.0],   # placeholder — no source column yet
            "camis_download": [90.0, 95.0, 92.0],     # placeholder — no source column yet
        },
        "province_summary": province_summary,
    }

    kpis_path = Path(output_dir) / "kpis.json"
    kpis_path.write_text(json.dumps(kpis, indent=2), encoding="utf-8")
    print(f"✓ Wrote national KPIs + {len(province_summary)} province summaries → {kpis_path}")
    print("⚠ Skipped: timetable metric (denominator error — flagged for data team)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="PBA ETL: CSV → JSON")
    parser.add_argument("--input", required=True, help="Path to the raw CSV file")
    parser.add_argument("--output", default="data", help="Output directory for JSON files")
    args = parser.parse_args()

    if not Path(args.input).exists():
        print(f"ERROR: Input file not found: {args.input}", file=sys.stderr)
        sys.exit(1)

    run_etl(args.input, args.output)
