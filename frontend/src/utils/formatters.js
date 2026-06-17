export function pct(value, decimals = 1) {
  if (value === null || value === undefined) return "—"
  return `${Number(value).toFixed(decimals)}%`
}

export function num(value) {
  if (value === null || value === undefined) return "—"
  return Number(value).toLocaleString()
}

export function delta(actual, target) {
  if (actual === null || actual === undefined || target === null) return null
  return +(actual - target).toFixed(1)
}
