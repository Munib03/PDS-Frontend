import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { registerUser } from "../api/auth"

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      await registerUser(form)
      navigate(`/verify-email?email=${encodeURIComponent(form.email)}`)
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Create account</h1>
        <p className="auth-subtitle">Create your plagiarism detection account</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="name-fields">
            <div>
              <label htmlFor="firstname">First name</label>
              <input id="firstname" name="firstname" value={form.firstname} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="lastname">Last name</label>
              <input id="lastname" name="lastname" value={form.lastname} onChange={handleChange} required />
            </div>
          </div>

          <label htmlFor="signup-email">Email</label>
          <input id="signup-email" name="email" type="email" value={form.email} onChange={handleChange} required />

          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" name="password" type="password" value={form.password} onChange={handleChange} required />

          {error && <p className="form-error">{error}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  )
}