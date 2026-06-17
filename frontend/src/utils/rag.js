export const RAG_COLORS = {
  Green:   { bg: "#e8f5ee", text: "#1a6b3a", border: "#1a6b3a" },
  Amber:   { bg: "#fff8e6", text: "#e8a000", border: "#e8a000" },
  Red:     { bg: "#fdf0ee", text: "#c0392b", border: "#c0392b" },
  Unknown: { bg: "#f5f5f5", text: "#4a4a4a", border: "#dddddd" },
}

export function ragColor(rating) {
  return RAG_COLORS[rating] || RAG_COLORS.Unknown
}

export function ragLabel(rating) {
  return rating || "Unknown"
}
