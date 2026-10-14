import { Link } from "react-router-dom";
import useAuthStore from "../stores/authStore";

const stats = [
  { label: "Total documents", value: "24", note: "All uploaded files" },
  { label: "Checked this week", value: "5", note: "Last 7 days" },
  { label: "AI conversations", value: "7", note: "Saved with the assistant" },
];

const documents = [
  { name: "Research Proposal.pdf", date: "Today", score: 8 },
  { name: "Final Project.docx", date: "Yesterday", score: 21 },
  { name: "Literature Review.pdf", date: "2 days ago", score: 14 },
];

const actions = [
  {
    title: "Check a document",
    text: "Upload a file and get a similarity report.",
    to: "/documents",
  },
  {
    title: "Ask the AI assistant",
    text: "Get help understanding a report or score.",
    to: "/assistant",
  },
];

function getFileType(name) {
  return name.split(".").pop()?.toUpperCase() || "DOC";
}

function getLevel(score) {
  if (score < 10) return "low";
  if (score < 20) return "medium";
  return "high";
}

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const firstName = user?.firstname || user?.firstName || "User";

  return (
    <main className="dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <span className="dash-hero-label">Overview</span>
          <h1>Welcome back, {firstName}</h1>
          <p>
            Check your documents for plagiarism and track every report in one
            place.
          </p>
        </div>

        <Link className="dash-hero-button" to="/documents">
          Check a document
        </Link>
      </section>

      <section className="dash-stats">
        {stats.map((stat) => (
          <article className="dash-stat" key={stat.label}>
            <span className="dash-stat-label">{stat.label}</span>
            <strong className="dash-stat-value">{stat.value}</strong>
            <span className="dash-stat-note">{stat.note}</span>
          </article>
        ))}
      </section>

      <div className="dash-grid">
        <section className="dash-card">
          <header className="dash-card-header">
            <div>
              <h2>Recent documents</h2>
              <p>Your latest plagiarism checks</p>
            </div>

            <Link className="dash-link" to="/documents">
              View all
            </Link>
          </header>

          <ul className="dash-docs">
            {documents.map((doc) => (
              <li className="dash-doc" key={doc.name}>
                <span className="dash-doc-type">{getFileType(doc.name)}</span>

                <div className="dash-doc-info">
                  <strong>{doc.name}</strong>
                  <span>{doc.date}</span>
                </div>

                <div className="dash-doc-score">
                  <div className="dash-bar" aria-hidden="true">
                    <span
                      className={`dash-bar-fill ${getLevel(doc.score)}`}
                      style={{ width: `${doc.score}%` }}
                    />
                  </div>
                  <strong>{doc.score}%</strong>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="dash-card">
          <header className="dash-card-header">
            <div>
              <h2>Quick actions</h2>
              <p>Jump to what you need</p>
            </div>
          </header>

          <div className="dash-actions">
            {actions.map((action) => (
              <Link className="dash-action" to={action.to} key={action.title}>
                <div>
                  <strong>{action.title}</strong>
                  <span>{action.text}</span>
                </div>
                <span className="dash-action-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
