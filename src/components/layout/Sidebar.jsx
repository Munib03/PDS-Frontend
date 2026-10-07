import { NavLink } from "react-router-dom"

const links = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/documents", label: "Documents" },
  { path: "/reports", label: "Reports" },
  { path: "/assistant", label: "AI Assistant" },
  { path: "/profile", label: "Profile" },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">P</div>
        <div>
          <strong>PDS</strong>
          <span>Plagiarism Detection</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}