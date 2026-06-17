import { RAGChip } from "./RAGChip"
import { pct } from "../utils/formatters"

export function KPICard({ value, label, target, unit = "%", rating }) {
  const displayValue = unit === "%" ? pct(value) : value?.toLocaleString?.() ?? value

  let deltaEl = null
  if (target !== undefined && value !== null && value !== undefined) {
    const diff = +(value - target).toFixed(1)
    const color = diff >= 0 ? "#1a6b3a" : "#c0392b"
    const sign = diff >= 0 ? "+" : ""
    deltaEl = (
      <span style={{ fontSize: "0.8rem", color, fontWeight: 600 }}>
        {sign}{diff}pp vs target
      </span>
    )
  }

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        padding: "1.25rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.4rem",
        minWidth: "160px",
        flex: "1 1 160px",
      }}
    >
      <span style={{ fontSize: "2rem", fontWeight: 700, lineHeight: 1.1 }}>{displayValue}</span>
      <span style={{ fontSize: "0.875rem", color: "#555" }}>{label}</span>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
        {rating && <RAGChip rating={rating} />}
        {deltaEl}
      </div>
    </div>
  )
}
