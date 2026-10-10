import { useMemo, useState } from "react";
import { Link } from "react-router-dom"


const sampleDocuments = [
  {
    id: 1,
    name: "Research Proposal.pdf",
    type: "PDF",
    date: "Today",
    status: "Completed",
    score: "8%",
  },
  {
    id: 2,
    name: "Final Project.docx",
    type: "DOCX",
    date: "Yesterday",
    status: "Processing",
    score: "—",
  },
  {
    id: 3,
    name: "Literature Review.pdf",
    type: "PDF",
    date: "2 days ago",
    status: "Completed",
    score: "14%",
  },
  {
    id: 4,
    name: "Assignment 03.docx",
    type: "DOCX",
    date: "5 days ago",
    status: "Needs review",
    score: "32%",
  },
];

export default function Documents() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const documents = useMemo(() => {
    return sampleDocuments.filter((document) => {
      const matchesSearch = document.name
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus = status === "All" || document.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  return (
    <main className="documents-page">
      <div className="documents-heading">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Documents</h1>
          <p>Upload and manage your plagiarism checks.</p>
        </div>
        <button className="primary-button" type="button">
          Upload document
        </button>
      </div>

      <section className="documents-stats">
        <article>
          <span>Total documents</span>
          <strong>24</strong>
        </article>
        <article>
          <span>Completed checks</span>
          <strong>18</strong>
        </article>
        <article>
          <span>Needs review</span>
          <strong>3</strong>
        </article>
      </section>

      <section className="documents-panel">
        <div className="documents-toolbar">
          <input
            type="search"
            placeholder="Search documents..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>All</option>
            <option>Completed</option>
            <option>Processing</option>
            <option>Needs review</option>
          </select>
        </div>

        <div className="documents-list">
          {documents.length === 0 ? (
            <p className="documents-empty">No documents found.</p>
          ) : (
            documents.map((document) => (
              <article className="document-item" key={document.id}>
                <div className="document-type">{document.type}</div>
                <div className="document-name">
                  <strong>{document.name}</strong>
                  <span>{document.date}</span>
                </div>
                <span
                  className={`document-status ${document.status.toLowerCase().replace(" ", "-")}`}
                >
                  {document.status}
                </span>
                <strong className="document-score">{document.score}</strong>
                <Link className="view-button" to={`/reports/${document.id}`}>
                  View
                </Link>{" "}
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
