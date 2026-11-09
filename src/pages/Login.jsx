import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth";
import useAuthStore from "../stores/authStore";
import Field from "../components/Field";
import PasswordInput from "../components/PasswordInput";
import "../styles/signupAndLogin.css";

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser(form);
      setAuth(data.token, data.user);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-split">
      <section className="auth-showcase">
        <h1>Your documents deserve originality.</h1>
        <p>Sign in to manage plagiarism checks and review document reports.</p>
      </section>

      <section className="auth-card">
        <h2>Welcome back</h2>
        <p className="auth-subtitle">Sign in to continue to your account.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <Field
            label="Email"
            id="login-email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
          />

          <label htmlFor="login-password">Password</label>
          <PasswordInput
            id="login-password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {error && <p className="form-error">{error}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Create one</Link>
        </p>
      </section>
    </main>
  );
}
