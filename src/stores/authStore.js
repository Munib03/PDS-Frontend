import { create } from "zustand"

function getSavedUser() {
  const savedUser = localStorage.getItem("user")

  if (!savedUser || savedUser === "undefined") {
    return null
  }

  try {
    return JSON.parse(savedUser)
  } catch {
    localStorage.removeItem("user")
    return null
  }
}

const useAuthStore = create((set) => ({
  token: localStorage.getItem("token"),
  user: getSavedUser(),

  setAuth: (token, user) => {
    localStorage.setItem("token", token)

    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    } else {
      localStorage.removeItem("user")
    }

    set({ token, user: user || null })
  },

  logout: () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    set({ token: null, user: null })
  },
}))

export default useAuthStore