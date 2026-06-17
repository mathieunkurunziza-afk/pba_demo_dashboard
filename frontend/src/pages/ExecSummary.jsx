import { api } from "../utils/api"
import { useFetch } from "../hooks/useFetch"
import { KPICard } from "../components/KPICard"
import { TrendChart } from "../components/TrendChart"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { ErrorMessage } from "../components/ErrorMessage"
import { num } from "../utils/formatters"

export function ExecSummary() {
  const { data, loading, error, refetch } = useFetch(api.getKPIs)

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />

  const trends = data.trends || {}

  return (
    <div style={{ padding: "1.5rem", maxWidth: "1100px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>
        Executive Summary
      </h1>
      <p style={{ color: "#666", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
        30 districts · 965 schools · Academic Year 2025/2026
      </p>

      {/* Funnel label */}
      <div style={{ ...sectionBox, marginBottom: "1.5rem" }}>
        <span style={{ fontWeight: 600, color: "#555", fontSize: "0.85rem" }}>
          Reach → Engagement → Outcomes
        </span>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1rem" }}>
          <KPICard value={data.total_schools} label="Schools Reached" unit="count" />
          <KPICard value={data.total_teachers} label="PBA Teachers" unit="count" />
          <KPICard value={data.total_students} label="Students" unit="count" />
          <KPICard
            value={data.schools_green_t3}
            label="Schools Green (T3)"
            target={70}
            rating={data.schools_green_t3 >= 70 ? "Green" : data.schools_green_t3 >= 50 ? "Amber" : "Red"}
          />
          <KPICard
            value={data.joint_visits_t3}
            label="Joint Visits T3"
            target={35}
            rating={data.joint_visits_t3 >= 35 ? "Green" : data.joint_visits_t3 >= 20 ? "Amber" : "Red"}
          />
        </div>
      </div>

      {/* Key stories */}
      <h2 style={sectionTitle}>School Green Rate Climbed 14pp Across Three Terms</h2>
      <div style={{ ...sectionBox, marginBottom: "1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
          <div>
            <p style={chartLabel}>School Performance Green Rate (target: 70%)</p>
            <TrendChart label="Green Rate" data={trends.school_performance} target={70} />
          </div>
          <div>
            <p style={chartLabel}>SBT Completion (target: 100%)</p>
            <TrendChart label="SBT Completion" data={trends.sbt_completion} target={100} />
          </div>
          <div>
            <p style={{ ...chartLabel, color: "#c0392b", fontWeight: 700 }}>
              Joint Visits Collapsed in T3 — 23pp Below Target
            </p>
            <TrendChart label="Joint Visits" data={trends.joint_visits} target={[25, 30, 35]} alertT3 />
          </div>
        </div>
      </div>

      {/* Province summary */}
      {data.province_summary?.length > 0 && (
        <>
          <h2 style={sectionTitle}>Province Overview — T3</h2>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {data.province_summary.map((p) => (
              <div key={p.province} style={{ ...sectionBox, flex: "1 1 180px" }}>
                <div style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{p.province}</div>
                <div style={{ fontSize: "0.8rem", color: "#555" }}>{num(p.school_count)} schools</div>
                <div style={{ fontSize: "0.8rem" }}>Green rate: {p.green_rate_t3?.toFixed(1) ?? "—"}%</div>
                <div style={{ fontSize: "0.8rem" }}>Joint visits: {p.joint_visits_t3?.toFixed(1) ?? "—"}%</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const sectionBox = {
  background: "#fff",
  border: "1px solid #e0e0e0",
  borderRadius: "8px",
  padding: "1.25rem",
}

const sectionTitle = {
  fontSize: "1.05rem",
  fontWeight: 700,
  marginBottom: "0.75rem",
  marginTop: "0",
}

const chartLabel = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "#333",
  marginBottom: "0.5rem",
  marginTop: 0,
}
