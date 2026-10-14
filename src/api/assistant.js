import api from "./axios";

const CHAT_BASE = "/ask";

function unwrap(response) {
  return response.data?.data ?? response.data;
}

function listFrom(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.threads)) return data.threads;
  if (Array.isArray(data?.messages)) return data.messages;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

export async function askAssistant(question, threadId) {
  const body = { question };

  if (threadId) body.threadId = threadId;

  const response = await api.post(CHAT_BASE, body);
  return unwrap(response);
}

export async function getThreads() {
  const response = await api.get(`${CHAT_BASE}/all`);
  return listFrom(unwrap(response));
}

export async function getThreadMessages(threadId) {
  const response = await api.get(`${CHAT_BASE}/${threadId}`)
  const data = unwrap(response)

  if (Array.isArray(data?.thread?.messages)) return data.thread.messages
  if (Array.isArray(data?.messages)) return data.messages

  return listFrom(data)
}