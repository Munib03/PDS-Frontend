import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuthStore from "../stores/authStore";
import { getDocuments } from "../api/documents";
import { getAllReports } from "../api/reports";
import { getThreads } from "../api/assistant";
import '../styles/dashboard.css';


function arrayFrom(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.docs)) return response.docs;
  if (Array.isArray(response?.documents)) return response.documents;
  if (Array.isArray(response?.reports)) return response.reports;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.docs)) return response.data.docs;
  if (Array.isArray(response?.data?.documents)) return response.data.documents;
  if (Array.isArray(response?.data?.reports)) return response.data.reports;

  return [];
}

function reportDocumentId(report) {
  return (
    report?.document_id ||
    report?.documentId ||
    report?.source_document_id ||
    report?.sourceDocumentId ||
    report?.document?.id ||
    report?.document?._id
  );
}

function reportSimilarity(report) {
  const value = Number(
    report?.overall_similarity ??
      report?.similarity_percentage ??
      report?.similarity_percent ??
      report?.similarity_score ??
      report?.similarityScore ??
      report?.similarity ??
      0,
  );

  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

function buildReportScores(reports) {
  const scores = {};

  reports.forEach((report) => {
    const documentId = reportDocumentId(report);

    if (!documentId) return;

    const key = String(documentId);
    scores[key] = Math.max(scores[key] ?? 0, reportSimilarity(report));
  });

  return scores;
}

function getFileType(documentType, name) {
  if (documentType === "application/pdf") return "PDF";
  if (documentType === "text/plain") return "TXT";
  if (name.includes(".")) return name.split(".").pop().toUpperCase();

  return "FILE";
}

function getScoreTone(score) {
  if (score < 15) return "low";
  if (score <= 30) return "medium";
  return "high";
}

function timeOf(item) {
  const time = new Date(
    item.created_at || item.createdAt || item.updated_at || item.updatedAt || 0,
  ).getTime();

  return Number.isNaN(time) ? 0 : time;
}

function formatDate(time) {
  if (!time) return "—";

  const days = Math.floor((Date.now() - time) / 86400000);

  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return new Date(time).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeDocument(document, reportScores) {
  const name = document.document_name || document.name || "Untitled Document";
  const time = timeOf(document);
  const reportScore = reportScores[String(document.id)];

  return {
    id: document.id,
    name,
    type: getFileType(document.document_type, name),
    time,
    date: formatDate(time),
    score: reportScore === undefined ? null : Math.round(reportScore),
  };
}

function normalizeThread(thread) {
  const time = timeOf(thread);

  return {
    id: thread.id || thread._id || thread.threadId,
    title: thread.title || "Untitled conversation",
    time,
    date: formatDate(time),
  };
}

function Icon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "file") {
    return (
      <svg {...props}>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
      </svg>
    );
  }

  if (name === "report") {
    return (
      <svg {...props}>
        <path d="M5 21V5" />
        <path d="M5 21h14" />
        <path d="M9 17v-5" />
        <path d="M13 17V8" />
        <path d="M17 17v-3" />
      </svg>
    );
  }

  if (name === "chat") {
    return (
      <svg {...props}>
        <path d="M20 12a8 8 0 0 1-11.5 7.2L4 20l1-4A8 8 0 1 1 20 12z" />
      </svg>
    );
  }

  if (name === "upload") {
    return (
      <svg {...props}>
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M5 20h14" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
      <path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </svg>
  );
}

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const firstName = user?.firstname || user?.firstName || "there";

  const [documents, setDocuments] = useState([]);
  const [reportCount, setReportCount] = useState(0);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const [documentsResult, reportsResult, threadsResult] =
        await Promise.allSettled([
          getDocuments(),
          getAllReports(),
          getThreads(),
        ]);

      if (!active) return;

      const reportScores =
        reportsResult.status === "fulfilled"
          ? buildReportScores(arrayFrom(reportsResult.value))
          : {};

      if (reportsResult.status === "fulfilled") {
        setReportCount(Object.keys(reportScores).length);
      }

      if (documentsResult.status === "fulfilled") {
        setDocuments(
          arrayFrom(documentsResult.value)
            .map((document) => normalizeDocument(document, reportScores))
            .sort((a, b) => b.time - a.time),
        );
      } else {
        setError(
          documentsResult.reason?.response?.data?.message ||
            "Unable to load your documents.",
        );
      }

      if (threadsResult.status === "fulfilled") {
        setThreads(
          threadsResult.value
            .map(normalizeThread)
            .sort((a, b) => b.time - a.time),
        );
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const weekAgo = Date.now() - 7 * 86400000;
  const uploadedThisWeek = documents.filter(
    (document) => document.time >= weekAgo,
  ).length;

  const recentDocuments = documents.slice(0, 4);
  const recentThreads = threads.slice(0, 4);

  const stats = [
    {
      label: "Total documents",
      value: documents.length,
      note: "All uploaded files",
      icon: "file",
    },
    {
      label: "Uploaded this week",
      value: uploadedThisWeek,
      note: "Last 7 days",
      icon: "check",
    },
    {
      label: "Reports",
      value: reportCount,
      note: "Documents with a report",
      icon: "report",
    },
  ];

  return (
    <main className="dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <span className="dash-hero-eyebrow">Overview</span>
          <h1>Welcome back, {firstName}</h1>
          <p>
            Check your documents for plagiarism and get help understanding every
            report.
          </p>

          <div className="dash-hero-actions">
            <Link className="dash-btn dash-btn-light" to="/documents">
              <Icon name="upload" />
              Check a document
            </Link>
            <Link className="dash-btn dash-btn-ghost" to="/ai-chat">
              <Icon name="spark" />
              Ask the AI assistant
            </Link>
          </div>
        </div>

        <span className="dash-hero-orb dash-hero-orb-one" aria-hidden="true" />
        <span className="dash-hero-orb dash-hero-orb-two" aria-hidden="true" />
      </section>

      {error && <p className="dash-error">{error}</p>}

      <section className="dash-stats">
        {stats.map((stat) => (
          <article className="dash-stat" key={stat.label}>
            <span className="dash-stat-icon">
              <Icon name={stat.icon} />
            </span>
            <div>
              <span className="dash-stat-label">{stat.label}</span>
              <strong className="dash-stat-value">
                {loading ? "—" : stat.value}
              </strong>
              <span className="dash-stat-note">{stat.note}</span>
            </div>
          </article>
        ))}
      </section>

      <div className="dash-grid">
        <section className="dash-card">
          <header className="dash-card-header">
            <div>
              <h2>Recent documents</h2>
              <p>Your latest uploads</p>
            </div>
            <Link className="dash-link" to="/documents">
              View all
            </Link>
          </header>

          {loading ? (
            <p className="dash-empty">Loading documents...</p>
          ) : recentDocuments.length === 0 ? (
            <p className="dash-empty">
              No documents yet. Upload one to run your first check.
            </p>
          ) : (
            <ul className="dash-docs">
              {recentDocuments.map((document) => (
                <li className="dash-doc" key={document.id}>
                  <Link
                    className="dash-doc-link"
                    to={`/reports/${document.id}`}
                  >
                    <span className="dash-doc-type">{document.type}</span>

                    <div className="dash-doc-info">
                      <strong>{document.name}</strong>
                      <span>{document.date}</span>
                    </div>
                  </Link>

                  {document.score !== null && (
                    <span
                      className={`dash-score dash-score-${getScoreTone(
                        document.score,
                      )}`}
                    >
                      {document.score}%
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-card">
          <header className="dash-card-header">
            <div>
              <h2>Recent AI conversations</h2>
              <p>Pick up where you left off</p>
            </div>
            <Link className="dash-link" to="/ai-chat">
              Open chat
            </Link>
          </header>

          {loading ? (
            <p className="dash-empty">Loading conversations...</p>
          ) : recentThreads.length === 0 ? (
            <p className="dash-empty">
              No conversations yet. Ask the assistant your first question.
            </p>
          ) : (
            <ul className="dash-threads">
              {recentThreads.map((thread) => (
                <li key={thread.id}>
                  <Link
                    className="dash-thread"
                    to={`/ai-chat?thread=${thread.id}`}
                  >
                    <span className="dash-thread-icon">
                      <Icon name="chat" />
                    </span>

                    <div className="dash-thread-info">
                      <strong>{thread.title}</strong>
                      <span>{thread.date}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
