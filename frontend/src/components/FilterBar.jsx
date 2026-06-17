const PROVINCES = ["", "East", "West", "North", "South", "Kigali City"]
const PERFORMANCE = ["", "Green", "Amber", "Red"]
const SCHOOL_TYPES = ["", "Public", "Private", "Government Aided"]

export function FilterBar({ filters, onChange }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
      <select
        value={filters.province || ""}
        onChange={(e) => set("province", e.target.value)}
        style={selectStyle}
      >
        <option value="">All Provinces</option>
        {PROVINCES.filter(Boolean).map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      {filters.district !== undefined && (
        <input
          type="text"
          placeholder="Filter by district…"
          value={filters.district || ""}
          onChange={(e) => set("district", e.target.value)}
          style={{ ...selectStyle, minWidth: "160px" }}
        />
      )}

      <select
        value={filters.performance || ""}
        onChange={(e) => set("performance", e.target.value)}
        style={selectStyle}
      >
        <option value="">All Performance</option>
        {PERFORMANCE.filter(Boolean).map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      {filters.school_type !== undefined && (
        <select
          value={filters.school_type || ""}
          onChange={(e) => set("school_type", e.target.value)}
          style={selectStyle}
        >
          <option value="">All School Types</option>
          {SCHOOL_TYPES.filter(Boolean).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      )}
    </div>
  )
}

const selectStyle = {
  padding: "0.4rem 0.75rem",
  border: "1px solid #ccc",
  borderRadius: "4px",
  fontSize: "0.875rem",
  background: "#fff",
  cursor: "pointer",
}
