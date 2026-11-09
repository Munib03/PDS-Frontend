import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  analyzeDocument,
  deleteDocument,
  getDocuments,
  uploadDocument,
} from "../api/documents";
import '../styles/document.css';



function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function extractDocuments(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.docs)) return response.docs;
  if (Array.isArray(response?.documents)) return response.documents;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.docs)) return response.data.docs;
  if (Array.isArray(response?.data?.documents)) return response.data.documents;
  return [];
}

function getSource(document) {
  return document?.document || document?.data?.document || document;
}

function getDocumentName(document) {
  const source = getSource(document);

  return (
    source?.document_name ||
    source?.documentName ||
    source?.original_name ||
    source?.originalName ||
    source?.original_filename ||
    source?.originalFilename ||
    source?.filename ||
    source?.file_name ||
    source?.fileName ||
    source?.name ||
    "Untitled Document"
  );
}

function getDocumentType(document, name) {
  const source = getSource(document);
  const mimeType =
    source?.document_type || source?.mime_type || source?.mimetype;

  if (mimeType === "application/pdf") return "PDF";
  if (mimeType === "text/plain") return "TXT";
  if (mimeType === "application/msword") return "DOC";
  if (mimeType?.includes("wordprocessingml")) return "DOCX";
  if (name.includes(".")) return name.split(".").pop().toUpperCase();

  return "FILE";
}

function normalizeDocument(document) {
  const source = getSource(document);
  const name = getDocumentName(document);

  return {
    id: source?.id || source?._id || source?.document_id,
    name,
    type: getDocumentType(document, name),
    date: formatDate(
      source?.created_at ||
        source?.createdAt ||
        source?.updated_at ||
        source?.updatedAt,
    ),
  };
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function AnalysisDialog({ analysis, onClose, onViewReport }) {
  const isRunning = analysis.status === "running";

  useEffect(() => {
    if (isRunning) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRunning, onClose]);

  return (
    <div
      className="analysis-backdrop"
      onClick={(event) => {
        if (!isRunning && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="analysis-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="analysis-title"
        aria-describedby="analysis-description"
      >
        {isRunning ? (
          <span className="analysis-spinner" aria-hidden="true" />
        ) : (
          <span className="analysis-icon" aria-hidden="true">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
        )}

        <h2 id="analysis-title">
          {isRunning ? "Running PDS check..." : "Your report is ready"}
        </h2>

        <p id="analysis-description">
          {isRunning ? (
            <>
              Checking <strong>{analysis.name}</strong> for plagiarism. This can
              take a moment.
            </>
          ) : (
            <>
              The plagiarism check for <strong>{analysis.name}</strong> is
              complete. You can open the report now or come back to it later
              from Reports.
            </>
          )}
        </p>

        {!isRunning && (
          <div className="analysis-actions">
            <button
              className="analysis-secondary"
              type="button"
              onClick={onClose}
            >
              Later
            </button>

            <button
              className="primary-button"
              type="button"
              onClick={onViewReport}
              autoFocus
            >
              View report
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Documents() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const actionMenuRef = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDocuments() {
      try {
        const response = await getDocuments();
        const records = extractDocuments(response);
        const normalizedDocuments = records
          .map(normalizeDocument)
          .filter((document) => document.id);

        if (active) setDocuments(normalizedDocuments);
      } catch (error) {
        if (active) {
          toast.error(getErrorMessage(error, "Unable to load documents."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDocuments();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target)
      ) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return documents.filter((document) =>
      document.name.toLowerCase().includes(query),
    );
  }, [documents, search]);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  const MAX_FILE_SIZE = 30 * 1024 * 1024;

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size must be 30 MB or less.");
      return;
    }

    try {
      setUploading(true);

      const response = await uploadDocument(file);
      const uploadedDocument =
        response?.document ||
        response?.data?.document ||
        response?.data ||
        response;

      const normalizedDocument = normalizeDocument(uploadedDocument);

      setDocuments((currentDocuments) => [
        normalizedDocument,
        ...currentDocuments,
      ]);

      toast.success("Document uploaded successfully");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to upload the document.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleAnalyze(document) {
    if (!document?.id) {
      toast.error("This document has no valid ID");
      return;
    }

    setOpenMenuId(null);
    setAnalysis({ status: "running", id: document.id, name: document.name });

    try {
      await analyzeDocument(document.id);

      setAnalysis({ status: "ready", id: document.id, name: document.name });
    } catch (error) {
      setAnalysis(null);

      toast.error(
        getErrorMessage(error, "Unable to start plagiarism analysis."),
      );
    }
  }

  function handleViewReport() {
    const id = analysis?.id;

    setAnalysis(null);

    if (id) navigate(`/reports/${id}`);
  }

  async function handleDelete(id) {
    if (!id) {
      toast.error("This document has no valid ID");
      return;
    }

    if (!window.confirm("Delete this document?")) return;

    try {
      setDeletingId(id);
      setOpenMenuId(null);
      await deleteDocument(id);

      setDocuments((currentDocuments) =>
        currentDocuments.filter(
          (document) => String(document.id) !== String(id),
        ),
      );
      toast.success("Document deleted successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete the document."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="documents-page">
      <input
        ref={fileInputRef}
        className="sr-only"
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleFileChange}
      />

      <header className="documents-heading">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Documents</h1>
          <p>Upload and manage your plagiarism checks.</p>
        </div>

        <button
          className="primary-button"
          type="button"
          onClick={openFilePicker}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload document"}
        </button>
      </header>

      <section className="documents-panel">
        <div className="documents-toolbar">
          <input
            type="search"
            value={search}
            placeholder="Search documents..."
            aria-label="Search documents"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="documents-list">
          {loading ? (
            <p className="documents-empty">Loading documents...</p>
          ) : filteredDocuments.length === 0 ? (
            <p className="documents-empty">
              {documents.length === 0
                ? "No documents uploaded yet."
                : "No documents match your search."}
            </p>
          ) : (
            filteredDocuments.map((document) => (
              <article className="document-item" key={document.id}>
                <div className="document-type" aria-hidden="true">
                  {document.type}
                </div>

                <div className="document-name">
                  <strong>{document.name}</strong>
                  <span>{document.date}</span>
                </div>

                <div
                  className="document-actions"
                  ref={openMenuId === document.id ? actionMenuRef : null}
                >
                  <button
                    className="document-action-button"
                    type="button"
                    aria-label={`More actions for ${document.name}`}
                    aria-expanded={openMenuId === document.id}
                    onClick={() =>
                      setOpenMenuId((currentId) =>
                        currentId === document.id ? null : document.id,
                      )
                    }
                  >
                    <span className="document-action-icon" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  </button>

                  {openMenuId === document.id && (
                    <div className="document-action-menu">
                      <button
                        className="analyze-document-button"
                        type="button"
                        disabled={analysis?.status === "running"}
                        onClick={() => handleAnalyze(document)}
                      >
                        Run PDS check
                      </button>

                      <button
                        className="delete-document-button"
                        type="button"
                        disabled={deletingId === document.id}
                        onClick={() => handleDelete(document.id)}
                      >
                        {deletingId === document.id
                          ? "Deleting..."
                          : "Delete document"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {analysis && (
        <AnalysisDialog
          analysis={analysis}
          onClose={() => setAnalysis(null)}
          onViewReport={handleViewReport}
        />
      )}
    </main>
  );
}
