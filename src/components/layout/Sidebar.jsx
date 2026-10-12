import { NavLink, useNavigate } from "react-router-dom";
import useAuthStore from "../../stores/authStore";

const links = [
  { path: "/ai-chat", label: "AI Chat", icon: "✦" },
  { path: "/dashboard", label: "Dashboard", icon: "▦" },
  { path: "/documents", label: "Documents", icon: "▤" },
  { path: "/reports", label: "Reports", icon: "▥" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const displayName = user?.firstname || user?.firstName || "User";
  const email = user?.email || "Account settings";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function handleProfileClick() {
    navigate("/profile");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">P</div>
        <div className="sidebar-brand-text">
          <strong>PDS</strong>
          <span>Plagiarism Detection</span>
        </div>
      </div>

      <nav className="sidebar-navigation" aria-label="Main navigation">
        <p className="sidebar-section-title">Workspace</p>

        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span className="sidebar-icon" aria-hidden="true">
              {link.icon}
            </span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          className="sidebar-profile"
          type="button"
          onClick={handleProfileClick}
          aria-label="Open profile"
        >
          <span className="profile-avatar">{avatarLetter}</span>
          <span className="profile-details">
            <strong>{displayName}</strong>
            <small>{email}</small>
          </span>
        </button>

        <button className="sidebar-logout" type="button" onClick={handleLogout}>
          <span aria-hidden="true">↪</span>
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
