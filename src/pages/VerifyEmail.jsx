import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { verifyEmail } from "../api/auth"
import useAuthStore from "../stores/authStore"

export default function VerifyEmail() {
  const location = useLocation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const email = new URLSearchParams(location.search).get("email") || ""

  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const data = await verifyEmail({ email, code })
      setAuth(data.token, data.user)
      navigate("/dashboard")
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "The verification code is invalid.",
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="verification-card">
        <h1>Verify your email</h1>
        <p>
          Enter the code sent to <strong>{email}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="verification-code">Verification code</label>
          <input
            id="verification-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Enter verification code"
            inputMode="numeric"
            required
          />

          {error && <p className="form-error">{error}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify email"}
          </button>
        </form>

        <button
          className="back-button"
          type="button"
          onClick={() => navigate("/signup")}
        >
          Back to signup
        </button>
      </section>
    </main>
  )
}