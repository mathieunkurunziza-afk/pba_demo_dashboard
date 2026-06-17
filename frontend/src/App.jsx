import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom"
import { ExecSummary } from "./pages/ExecSummary"
import { Trends } from "./pages/Trends"
import { Districts } from "./pages/Districts"
import { Attention } from "./pages/Attention"
import "./index.css"

const NAV_LINKS = [
  { to: "/", label: "Executive Summary", end: true },
  { to: "/trends", label: "Trends" },
  { to: "/districts", label: "Districts" },
  { to: "/attention", label: "Needs Attention" },
]

function Nav() {
  return (
    <nav className="top-nav">
      <div className="nav-brand">PBA Sustainability Dashboard</div>
      <div className="nav-links">
        {NAV_LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default function App() {
  const base = import.meta.env.BASE_URL || "/"
  return (
    <BrowserRouter basename={base}>
      <Nav />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ExecSummary />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/districts" element={<Districts />} />
          <Route path="/attention" element={<Attention />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
