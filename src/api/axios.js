import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"]
    delete config.headers["content-type"]
  } else if (config.data && typeof config.data === "object") {
    config.headers["Content-Type"] = "application/json"
  }

  return config
})

export default api