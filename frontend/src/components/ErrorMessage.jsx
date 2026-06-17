export function ErrorMessage({ message, onRetry }) {
  return (
    <div
      style={{
        padding: "2rem",
        textAlign: "center",
        color: "#c0392b",
        background: "#fdf0ee",
        border: "1px solid #c0392b",
        borderRadius: "8px",
        margin: "2rem",
      }}
    >
      <p style={{ fontWeight: 600, marginBottom: "1rem" }}>Error loading data</p>
      <p style={{ fontSize: "0.875rem", marginBottom: "1rem" }}>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: "#c0392b",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            padding: "0.5rem 1.25rem",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Retry
        </button>
      )}
    </div>
  )
}
