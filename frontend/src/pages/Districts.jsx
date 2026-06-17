import { useState, useMemo } from "react"
import { api } from "../utils/api"
import { useFetch } from "../hooks/useFetch"
import { FilterBar } from "../components/FilterBar"
import { DistrictTable } from "../components/DistrictTable"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { ErrorMessage } from "../components/ErrorMessage"

export function Districts() {
  const { data: districts, loading, error, refetch } = useFetch(api.getDistricts)
  const [filters, setFilters] = useState({ province: "", performance: "" })

  const filtered = useMemo(() => {
    if (!districts) return []
    return districts.filter((d) => {
      if (filters.province && d.province?.toLowerCase() !== filters.province.toLowerCase()) return false
      if (filters.performance && d.t3_rag_rating !== filters.performance) return false
      return true
    })
  }, [districts, filters])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />

  const persistentRed = (districts || []).filter(
    (d) =>
      d.t3_rag_rating === "Red" ||
      (d.t3_rag_rating === "Amber" && d.name === "Rutsiro") ||
      d.province === "West"
  )

  return (
    <div style={{ padding: "1.5rem", maxWidth: "1100px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>
        District Performance
      </h1>
      <p style={{ color: "#666", marginBottom: "1rem", fontSize: "0.9rem" }}>
        Sorted worst-first by T3 Green rate. Click a row to drill down.
      </p>

      {/* Persistent underperformer callout */}
      <div
        style={{
          background: "#fdf0ee",
          border: "1px solid #c0392b",
          borderRadius: "8px",
          padding: "0.85rem 1.25rem",
          marginBottom: "1.25rem",
          fontSize: "0.875rem",
        }}
      >
        <strong style={{ color: "#c0392b" }}>Persistent underperformers requiring targeted support:</strong>
        {" "}West Province and Rutsiro district were Red or Amber across all three terms.
        These districts need dedicated follow-up from the implementation team.
      </div>

      <FilterBar filters={filters} onChange={setFilters} />

      <div style={{ color: "#555", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
        Showing {filtered.length} of {(districts || []).length} districts
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <DistrictTable districts={filtered} />
      </div>
    </div>
  )
}
