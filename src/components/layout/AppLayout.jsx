import Sidebar from "./sidebar";
import Header from "./Header";

export default function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-content">
        <Header />
        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}