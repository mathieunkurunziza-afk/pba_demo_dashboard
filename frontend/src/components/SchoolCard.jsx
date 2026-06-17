import { RAGChip } from "./RAGChip"
import { pct } from "../utils/formatters"

const METRIC_LABELS = {
  school_performance: "School Performance",
  sbt_conducted: "SBT Conducted",
  joint_visits: "Joint Visits",
  dos_survey: "DOS Survey",
  project_assignment: "Project Assignment",
  project_feedback: "Project Feedback",
  project_presentation: "Project Presentation",
}

const TARGETS = {
  school_performance: 70,
  sbt_conducted: 100,
  joint_visits: 35,
  dos_survey: 100,
  project_assignment: 80,
  project_feedback: 80,
  project_presentation: 80,
}

function FlaggedMetric({ field, value }) {
  const target = TARGETS[field]
  const gap = target !== undefined && value !== null ? +(value - target).toFixed(1) : null
  const color = gap !== null && gap < 0 ? "#c0392b" : "#1a6b3a"
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "0.2rem 0", fontSize: "0.8rem" }}>
      <span style={{ color: "#555" }}>{METRIC_LABELS[field] || field}</span>
      <span style={{ fontWeight: 600, color }}>
        {pct(value)}
        {gap !== null && <span style={{ marginLeft: "0.25rem", fontSize: "0.75rem" }}>({gap >= 0 ? "+" : ""}{gap}pp)</span>}
      </span>
    </div>
  )
}

export function SchoolCard({ school }) {
  const t3 = school.term3 || {}
  const flagged = Object.entries(METRIC_LABELS)
    .filter(([field]) => {
      const val = t3[field]
      const target = TARGETS[field]
      return val !== null && val !== undefined && target !== undefined && val < target
    })
    .map(([field]) => field)

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        padding: "1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{school.school_name}</div>
          <div style={{ fontSize: "0.8rem", color: "#666" }}>
            {school.district} · {school.province}
          </div>
        </div>
        <RAGChip rating={school.t3_rag_rating} />
      </div>

      {flagged.length > 0 && (
        <div style={{ borderTop: "1px solid #eee", paddingTop: "0.5rem" }}>
          {flagged.map((field) => (
            <FlaggedMetric key={field} field={field} value={t3[field]} />
          ))}
        </div>
      )}
    </div>
  )
}
