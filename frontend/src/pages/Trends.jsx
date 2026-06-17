import { api } from "../utils/api"
import { useFetch } from "../hooks/useFetch"
import { TrendChart } from "../components/TrendChart"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { ErrorMessage } from "../components/ErrorMessage"

const CHARTS = [
  {
    key: "school_performance",
    title: "School Performance Green Rate Climbed Strongly",
    label: "Green Rate",
    target: 70,
    alertT3: false,
  },
  {
    key: "sbt_completion",
    title: "SBT Completion Dipped in T3 — Monitor Closely",
    label: "SBT Completion",
    target: 100,
    alertT3: true,
  },
  {
    key: "joint_visits",
    title: "Joint Visits Collapsed in T3 — 23pp Below Target",
    label: "Joint Visits",
    target: [25, 30, 35],
    alertT3: true,
  },
  {
    key: "dos_survey",
    title: "DOS Survey Submission Tracking Well",
    label: "DOS Survey",
    target: 100,
    alertT3: false,
  },
  {
    key: "pba_update_call",
    title: "PBA Update Call Attendance",
    label: "Call Attendance",
    target: [75, 80, 90],
    alertT3: false,
  },
  {
    key: "camis_download",
    title: "CAMIS Project Download",
    label: "CAMIS Download",
    target: 100,
    alertT3: false,
  },
]

export function Trends() {
  const { data, loading, error, refetch } = useFetch(api.getKPIs)

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />

  const trends = data.trends || {}

  return (
    <div style={{ padding: "1.5rem", maxWidth: "1100px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>
        Term-over-Term Trends
      </h1>
      <p style={{ color: "#666", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
        All metrics compared against targets — T1, T2, T3
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {CHARTS.map((chart) => (
          <div
            key={chart.key}
            style={{
              background: "#fff",
              border: chart.alertT3 ? "1px solid #c0392b" : "1px solid #e0e0e0",
              borderRadius: "8px",
              padding: "1.25rem",
            }}
          >
            <h3
              style={{
                fontSize: "0.9rem",
                fontWeight: 700,
                marginTop: 0,
                marginBottom: "1rem",
                color: chart.alertT3 ? "#c0392b" : "#1a1a1a",
              }}
            >
              {chart.title}
            </h3>
            <TrendChart
              label={chart.label}
              data={trends[chart.key] || []}
              target={chart.target}
              alertT3={chart.alertT3}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
