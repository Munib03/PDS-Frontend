import api from "./axios";

export async function getAllReports() {
  const response = await api.get("/reports/all");
  return response.data;
}

export async function getDocumentReport(documentId) {
  if (!documentId) {
    throw new Error("Document ID is missing");
  }

  const response = await api.get(`/reports/${documentId}`);
  return response.data;
}
