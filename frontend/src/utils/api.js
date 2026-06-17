const STATIC_MODE = import.meta.env.VITE_STATIC_MODE === "true"
const BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

async function request(path, staticFile) {
  if (STATIC_MODE) {
    const base = import.meta.env.BASE_URL || "/"
    const res = await fetch(`${base}data/${staticFile}`)
    if (!res.ok) throw new Error(`Failed to load static data: ${staticFile}`)
    return res.json()
  }
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(`API error ${res.status}: ${detail}`)
  }
  return res.json()
}

function buildQuery(params) {
  if (!params) return ""
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v)
  })
  const str = q.toString()
  return str ? `?${str}` : ""
}

export const api = {
  getKPIs: () => request("/api/kpis", "kpis.json"),
  getDistricts: (params) => request(`/api/districts${buildQuery(params)}`, "districts.json"),
  getDistrict: (name) => request(`/api/districts/${encodeURIComponent(name)}`, "districts.json"),
  getSchools: (params) => request(`/api/schools${buildQuery(params)}`, "schools.json"),
  getSchoolsAttention: () => request("/api/schools/attention", "schools.json"),
}
