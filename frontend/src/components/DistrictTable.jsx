import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { RAGChip } from "./RAGChip"
import { pct } from "../utils/formatters"

const COLS = [
  { key: "name", label: "District" },
  { key: "school_count", label: "Schools" },
  { key: "t1_perf", label: "T1 Green %" },
  { key: "t2_perf", label: "T2 Green %" },
  { key: "t3_perf", label: "T3 Green %" },
  { key: "t3_rag_rating", label: "T3 RAG" },
]

function getPerf(district, term) {
  return district?.[term]?.school_performance ?? null
}

export function DistrictTable({ districts = [] }) {
  const [sortKey, setSortKey] = useState("t3_perf")
  const [sortAsc, setSortAsc] = useState(true)
  const navigate = useNavigate()

  function toggleSort(key) {
    if (sortKey === key) setSortAsc((a) => !a)
    else { setSortKey(key); setSortAsc(true) }
  }

  const sorted = [...districts].sort((a, b) => {
    let av, bv
    if (sortKey === "name") { av = a.name; bv = b.name }
    else if (sortKey === "school_count") { av = a.school_count; bv = b.school_count }
    else if (sortKey === "t1_perf") { av = getPerf(a, "term1") ?? -1; bv = getPerf(b, "term1") ?? -1 }
    else if (sortKey === "t2_perf") { av = getPerf(a, "term2") ?? -1; bv = getPerf(b, "term2") ?? -1 }
    else if (sortKey === "t3_perf") { av = getPerf(a, "term3") ?? -1; bv = getPerf(b, "term3") ?? -1 }
    else if (sortKey === "t3_rag_rating") { av = a.t3_rag_rating; bv = b.t3_rag_rating }
    else return 0
    if (av < bv) return sortAsc ? -1 : 1
    if (av > bv) return sortAsc ? 1 : -1
    return 0
  })

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            {COLS.map((col) => (
              <th
                key={col.key}
                onClick={() => toggleSort(col.key)}
                style={{ ...thStyle, cursor: "pointer" }}
              >
                {col.label} {sortKey === col.key ? (sortAsc ? "↑" : "↓") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((d) => (
            <tr
              key={d.name}
              onClick={() => navigate(`/districts/${encodeURIComponent(d.name)}`)}
              style={{ cursor: "pointer", borderBottom: "1px solid #eee" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#f9f9f9")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "")}
            >
              <td style={tdStyle}>
                <strong>{d.name}</strong>
                <span style={{ color: "#777", marginLeft: "0.5rem", fontSize: "0.8rem" }}>
                  {d.province}
                </span>
              </td>
              <td style={tdStyle}>{d.school_count}</td>
              <td style={tdStyle}>{pct(getPerf(d, "term1"))}</td>
              <td style={tdStyle}>{pct(getPerf(d, "term2"))}</td>
              <td style={tdStyle}>{pct(getPerf(d, "term3"))}</td>
              <td style={tdStyle}><RAGChip rating={d.t3_rag_rating} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const thStyle = {
  padding: "0.6rem 1rem",
  textAlign: "left",
  fontWeight: 600,
  borderBottom: "2px solid #ddd",
  whiteSpace: "nowrap",
}

const tdStyle = {
  padding: "0.6rem 1rem",
  verticalAlign: "middle",
}
