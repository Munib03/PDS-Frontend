import { useNavigate } from "react-router-dom"
import useAuthStore from "../../stores/authStore"

export default function Header() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  function handleLogout() {
    logout()
    navigate("/login", { replace: true })
  }

  return (
    <header className="app-header">
      <div>
        <h2>Plagiarism Detection System</h2>
        <p>Manage and review your documents</p>
      </div>

      <div className="header-user">
        <span>{user?.firstname || user?.email || "User"}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </header>
  )
}