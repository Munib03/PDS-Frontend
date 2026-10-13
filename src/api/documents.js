import api from "./axios";

export async function getDocuments() {
  const response = await api.get("/docs/all");
  const body = response.data;

  if (Array.isArray(body)) return body;
  if (Array.isArray(body.documents)) return body.documents;
  if (Array.isArray(body.docs)) return body.docs;
  if (Array.isArray(body.result)) return body.result;
  if (Array.isArray(body.data)) return body.data;
  if (Array.isArray(body.data?.documents)) return body.data.documents;
  if (Array.isArray(body.data?.docs)) return body.data.docs;
  if (Array.isArray(body.data?.result)) return body.data.result;

  return [];
}

export async function uploadDocument(file) {
  if (!(file instanceof File)) {
    throw new Error("No valid file selected");
  }

  const formData = new FormData();
  formData.append("file", file, file.name);

  const response = await api.post("/docs", formData);
  return response.data?.data || response.data;
}

export async function getDocument(id) {
  const response = await api.get(`/docs/${id}`);
  return response.data?.data || response.data;
}

export async function deleteDocument(id) {
  if (!id) throw new Error("Document ID is missing!");

  await api.delete(`/docs/${id}`);
}

export async function analyzeDocument(documentId) {
  if (!documentId) {
    throw new Error("Document ID is missing");
  }

  const response = await api.get(`/docs/analyze/${documentId}`);
  return response.data;
}
