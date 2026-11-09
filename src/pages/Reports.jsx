import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getDocuments } from "../api/documents";
import { getAllReports, getDocumentReport } from "../api/reports";
import '../styles/report.css';


function arrayFrom(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.docs)) return response.docs;
  if (Array.isArray(response?.documents)) return response.documents;
  if (Array.isArray(response?.reports)) return response.reports;
  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.result)) {
    return response.data.result;
  }

  if (Array.isArray(response?.data?.docs)) {
    return response.data.docs;
  }

  if (Array.isArray(response?.data?.documents)) {
    return response.data.documents;
  }

  if (Array.isArray(response?.data?.reports)) {
    return response.data.reports;
  }

  return [];
}

function unwrap(value) {
  return value?.document || value?.data?.document || value;
}

function idOf(value) {
  const item = unwrap(value);

  return item?.id || item?._id || item?.document_id || item?.documentId;
}

function nameOf(value) {
  const item = unwrap(value);

  return (
    item?.document_name ||
    item?.documentName ||
    item?.original_name ||
    item?.originalName ||
    item?.original_filename ||
    item?.originalFilename ||
    item?.filename ||
    item?.file_name ||
    item?.fileName ||
    item?.name ||
    "Untitled Document"
  );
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

function comparedDocumentId(report) {
  return (
    report?.compared_with_id ||
    report?.comparedWithId ||
    report?.matched_document_id ||
    report?.matchedDocumentId ||
    report?.compared_document_id ||
    report?.comparedDocumentId
  );
}

function similarity(report) {
  const value = Number(
    report?.overall_similarity ??
      report?.similarity_percentage ??
      report?.similarity_percent ??
      report?.similarity_score ??
      report?.similarityScore ??
      report?.similarity ??
      0,
  );

  if (!Number.isFinite(value)) return 0;

  const clamped = Math.max(0, Math.min(100, value));

  return Math.round(clamped * 10) / 10;
}

function rawDate(value) {
  return (
    value?.created_at ||
    value?.createdAt ||
    value?.updated_at ||
    value?.updatedAt ||
    ""
  );
}

function formatDate(raw) {
  if (!raw) return "";

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function dedupeByComparedDocument(rows) {
  const byCompared = new Map();

  rows.forEach((row) => {
    const comparedId = comparedDocumentId(row);

    if (!comparedId) return;

    const key = String(comparedId);
    const existing = byCompared.get(key);

    if (!existing || similarity(row) > similarity(existing)) {
      byCompared.set(key, row);
    }
  });

  return Array.from(byCompared.values());
}

function groupReportsByDocument(rows) {
  const groups = new Map();

  rows.forEach((row) => {
    const documentId = reportDocumentId(row);

    if (!documentId) return;

    const key = String(documentId);

    if (!groups.has(key)) {
      groups.set(key, {
        documentId: key,
        rows: [],
        sample: row,
      });
    }

    groups.get(key).rows.push(row);
  });

  return Array.from(groups.values()).map((group) => {
    const compared = dedupeByComparedDocument(group.rows);
    const scores = compared.map(similarity);

    const latestDate = group.rows.map(rawDate).filter(Boolean).sort().pop();

    return {
      documentId: group.documentId,
      sample: group.sample,
      score: scores.length ? Math.max(...scores) : 0,
      comparedCount: compared.length,
      date: latestDate || "",
    };
  });
}

export default function Reports() {
  const { id } = useParams();

  const [reports, setReports] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [detailRows, setDetailRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  const documentNames = useMemo(() => {
    const map = {};

    documents.forEach((document) => {
      const documentId = idOf(document);

      if (documentId) {
        map[String(documentId)] = nameOf(document);
      }
    });

    return map;
  }, [documents]);

  const groupedReports = useMemo(
    () => groupReportsByDocument(reports),
    [reports],
  );

  const matchedRows = useMemo(
    () => dedupeByComparedDocument(detailRows),
    [detailRows],
  );

  useEffect(() => {
    let active = true;

    async function loadReportList() {
      try {
        setLoading(true);

        const [reportsResponse, documentsResponse] = await Promise.all([
          getAllReports(),
          getDocuments(),
        ]);

        if (!active) return;

        setReports(arrayFrom(reportsResponse));
        setDocuments(arrayFrom(documentsResponse));
      } catch (error) {
        if (active) {
          toast.error(errorMessage(error, "Unable to load reports."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReportList();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!id) {
      setDetailRows([]);
      return undefined;
    }

    let active = true;

    async function loadReportDetail() {
      try {
        setDetailLoading(true);

        const response = await getDocumentReport(id);

        if (active) {
          setDetailRows(arrayFrom(response));
        }
      } catch (error) {
        if (active) {
          toast.error(errorMessage(error, "Unable to load this report."));
        }
      } finally {
        if (active) setDetailLoading(false);
      }
    }

    loadReportDetail();

    return () => {
      active = false;
    };
  }, [id]);

  if (!id) {
    return (
      <main className="report-page">
        <header className="report-header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Reports</h1>
            <p className="report-subtitle">
              Review plagiarism analysis for your documents.
            </p>
          </div>
        </header>

        <section className="report-section report-list-section">
          <div className="section-heading">
            <div>
              <h2>All reports</h2>
              <p>Select a document to view its report.</p>
            </div>
          </div>

          {loading ? (
            <p className="documents-empty">Loading reports...</p>
          ) : groupedReports.length === 0 ? (
            <p className="documents-empty">No reports available yet.</p>
          ) : (
            <div className="source-list">
              {groupedReports.map((group) => {
                const name =
                  documentNames[group.documentId] || nameOf(group.sample);

                const subtitle = [
                  `${group.comparedCount} ${
                    group.comparedCount === 1 ? "document" : "documents"
                  } compared`,
                  formatDate(group.date),
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <Link
                    className="source-row report-list-row"
                    key={group.documentId}
                    to={`/reports/${group.documentId}`}
                  >
                    <div className="source-number">{group.score}%</div>

                    <div className="source-details">
                      <strong>{name}</strong>
                      <span>{subtitle}</span>
                    </div>

                    <span className="source-action">View report</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    );
  }

  const selectedName = documentNames[String(id)] || "Untitled Document";

  const overallSimilarity = matchedRows.length
    ? Math.max(...matchedRows.map(similarity))
    : 0;

  return (
    <main className="report-page">
      <header className="report-header">
        <div>
          <p className="eyebrow">Plagiarism report</p>
          <h1>{selectedName}</h1>
        </div>

        <Link className="secondary-button" to="/reports">
          All reports
        </Link>
      </header>

      {detailLoading ? (
        <p className="documents-empty">Loading report...</p>
      ) : (
        <>
          <section className="report-overview">
            <article className="score-card">
              <div
                className="score-ring"
                style={{
                  "--similarity": `${overallSimilarity}%`,
                }}
              >
                <strong>{overallSimilarity}%</strong>
                <span>similarity</span>
              </div>

              <div className="score-copy">
                <span className="report-label">Overall similarity</span>
                <h2>{overallSimilarity}%</h2>
                <p>Highest similarity found against your other documents.</p>
              </div>
            </article>

            <article className="report-stat-card">
              <span className="report-label">Documents compared</span>
              <strong>{matchedRows.length}</strong>
              <span>Documents checked in this analysis</span>
            </article>
          </section>

          <section className="report-section">
            <div className="section-heading">
              <div>
                <h2>Compared documents</h2>
                <p>How this document matches each of your other documents.</p>
              </div>
            </div>

            {matchedRows.length === 0 ? (
              <p className="documents-empty">No comparison results found.</p>
            ) : (
              <div className="source-list">
                {matchedRows.map((row) => {
                  const comparedId = comparedDocumentId(row);

                  const score = similarity(row);

                  return (
                    <article className="source-row" key={comparedId}>
                      <div className="source-number">{score}%</div>

                      <div className="source-details">
                        <strong>
                          {documentNames[String(comparedId)] ||
                            "Compared document"}
                        </strong>

                        <div className="report-progress" aria-hidden="true">
                          <span style={{ width: `${score}%` }} />
                        </div>
                      </div>

                      <span className="source-action">{score}% match</span>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
