import { ragColor } from "../utils/rag"

export function RAGChip({ rating }) {
  const colors = ragColor(rating)
  return (
    <span
      style={{
        background: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        borderRadius: "4px",
        padding: "2px 8px",
        fontSize: "0.75rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {rating || "Unknown"}
    </span>
  )
}
