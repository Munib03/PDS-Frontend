import { Link } from "react-router-dom"
import useAuthStore from "../stores/authStore"

const documents = [
  { name: "Research Proposal.pdf", status: "Completed", score: "8%", date: "Today" },
  { name: "Final Project.docx", status: "Processing", score: "—", date: "Yesterday" },
  { name: "Literature Review.pdf", status: "Completed", score: "14%", date: "2 days ago" },
]

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const firstName = user?.firstname || user?.firstName || "User"

  return (
    <main className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Welcome back, {firstName}</h1>
          <p className="dashboard-subtitle">
            Here is what is happening with your documents.
          </p>
        </div>
        <Link className="primary-button dashboard-action" to="/documents">
          Check a document
        </Link>
      </div>

      <section className="dashboard-stats">
        <article className="dashboard-stat">
          <span className="stat-label">Total documents</span>
          <strong>24</strong>
          <span className="stat-note">All uploaded documents</span>
        </article>
        <article className="dashboard-stat">
          <span className="stat-label">Completed checks</span>
          <strong>18</strong>
          <span className="stat-note">Ready to review</span>
        </article>
        <article className="dashboard-stat">
          <span className="stat-label">Processing</span>
          <strong>3</strong>
          <span className="stat-note">Currently being checked</span>
        </article>
        <article className="dashboard-stat">
          <span className="stat-label">Average similarity</span>
          <strong>11%</strong>
          <span className="stat-note">Across completed checks</span>
        </article>
      </section>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent documents</h2>
            <p>Your latest plagiarism checks.</p>
          </div>
          <Link to="/documents" className="panel-link">
            View all
          </Link>
        </div>

        <div className="document-list">
          {documents.map((document) => (
            <div className="document-row" key={document.name}>
              <div className="document-icon">PDF</div>
              <div className="document-info">
                <strong>{document.name}</strong>
                <span>{document.date}</span>
              </div>
              <span className={`document-status ${document.status.toLowerCase()}`}>
                {document.status}
              </span>
              <strong className="document-score">{document.score}</strong>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}