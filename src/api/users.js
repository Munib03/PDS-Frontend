import api from "./axios"

export async function getCurrentUser() {
  const response = await api.get("/users/me")
  return response.data
}

export async function updateProfile(id, data) {
  const response = await api.patch(`/users/${id}`, data)
  return response.data
}