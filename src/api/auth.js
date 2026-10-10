import api from "./axios"

export async function loginUser(data) {
  const response = await api.post("/users/login", data)
  return response.data
}

export async function registerUser(data) {
  const response = await api.post("/users/register", data)
  return response.data
}

export async function verifyEmail(data) {
  const response = await api.post("/users/verify-email", data)
  return response.data
}
