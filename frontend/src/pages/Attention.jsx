import { useState, useMemo } from "react"
import { api } from "../utils/api"
import { useFetch } from "../hooks/useFetch"
import { FilterBar } from "../components/FilterBar"
import { SchoolCard } from "../components/SchoolCard"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { ErrorMessage } from "../components/ErrorMessage"

export function Attention() {
  const { data: schools, loading, error, refetch } = useFetch(api.getSchoolsAttention)
  const [filters, setFilters] = useState({ province: "", district: "", performance: "" })

  const filtered = useMemo(() => {
    if (!schools) return []
    return schools.filter((s) => {
      if (filters.province && s.province?.toLowerCase() !== filters.province.toLowerCase()) return false
      if (filters.district && !s.district?.toLowerCase().includes(filters.district.toLowerCase())) return false
      if (filters.performance && s.t3_rag_rating !== filters.performance) return false
      return true
    })
  }, [schools, filters])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />

  const redCount = filtered.filter((s) => s.t3_rag_rating === "Red").length
  const amberCount = filtered.filter((s) => s.t3_rag_rating === "Amber").length

  return (
    <div style={{ padding: "1.5rem", maxWidth: "1100px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.25rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>
          Schools Needing Attention
        </h1>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <span style={badge("#fdf0ee", "#c0392b")}>{redCount} Red</span>
          <span style={badge("#fff8e6", "#e8a000")}>{amberCount} Amber</span>
          <span style={badge("#f0f0f0", "#333")}>{filtered.length} total</span>
        </div>
      </div>
      <p style={{ color: "#666", marginBottom: "1.25rem", fontSize: "0.9rem" }}>
        Schools rated Red or Amber in T3. Showing metrics below target.
      </p>

      <FilterBar filters={filters} onChange={setFilters} />

      {filtered.length === 0 ? (
        <div style={{ padding: "3rem", textAlign: "center", color: "#777" }}>
          No schools match the current filters.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "1rem",
          }}
        >
          {filtered.map((school) => (
            <SchoolCard key={school.school_id} school={school} />
          ))}
        </div>
      )}
    </div>
  )
}

function badge(bg, color) {
  return {
    background: bg,
    color,
    border: `1px solid ${color}`,
    borderRadius: "12px",
    padding: "3px 10px",
    fontSize: "0.8rem",
    fontWeight: 600,
  }
}
