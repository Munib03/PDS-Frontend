import { Link, useParams } from "react-router-dom"

const report = {
  name: "Research Proposal.pdf",
  date: "Checked today",
  score: 8,
  risk: "Low risk",
  words: "2,480",
  sources: 3,
}

const matches = [
  {
    source: "Google Scholar",
    title: "Research methodology and academic writing",
    similarity: "4%",
  },
  {
    source: "University Repository",
    title: "Introduction to research proposal writing",
    similarity: "3%",
  },
  {
    source: "Academic Journal",
    title: "Research design principles",
    similarity: "1%",
  },
]

export default function Reports() {
  const { id } = useParams()

  return (
    <main className="report-page">
      <div className="report-header">
        <div>
          <p className="eyebrow">Plagiarism report</p>
          <h1>{report.name}</h1>
          <p className="report-date">{report.date} · Report #{id || "001"}</p>
        </div>
        <button className="secondary-button" type="button">
          Download report
        </button>
      </div>

      <section className="report-overview">
        <article className="score-card">
          <div className="score-ring">
            <strong>{report.score}%</strong>
            <span>similarity</span>
          </div>
          <div>
            <span className="report-label">Overall result</span>
            <h2>{report.risk}</h2>
            <p>Most of your document appears to be original.</p>
          </div>
        </article>

        <article className="report-stat-card">
          <span className="report-label">Words checked</span>
          <strong>{report.words}</strong>
          <span>Across the full document</span>
        </article>

        <article className="report-stat-card">
          <span className="report-label">Matched sources</span>
          <strong>{report.sources}</strong>
          <span>Sources require review</span>
        </article>
      </section>

      <section className="report-section">
        <div className="section-heading">
          <div>
            <h2>Matched sources</h2>
            <p>Review the sources that contributed to the similarity score.</p>
          </div>
          <span className="report-badge low">8% similarity</span>
        </div>

        <div className="source-list">
          {matches.map((match) => (
            <article className="source-row" key={match.title}>
              <div className="source-number">{match.similarity}</div>
              <div className="source-details">
                <strong>{match.title}</strong>
                <span>{match.source}</span>
              </div>
              <button className="source-action" type="button">
                Review match
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="report-section findings-section">
        <div className="section-heading">
          <div>
            <h2>Findings</h2>
            <p>Potentially similar passages found in the document.</p>
          </div>
        </div>

        <div className="finding-card">
          <span className="finding-number">01</span>
          <div>
            <p className="finding-text">
              Research is a systematic process used to collect and analyze information.
            </p>
            <p className="finding-source">Similar to: University Repository · 3%</p>
          </div>
        </div>
      </section>
    </main>
  )
}