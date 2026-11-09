import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/auth";
import useAuthStore from "../stores/authStore";
import Field from "../components/Field";
import "../styles/signupAndLogin.css";
import "../styles/verify-email.css";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const email = searchParams.get("email") || "";

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await verifyEmail({ email, code });
      setAuth(data.token, data.user);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "The verification code is invalid.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="verification-card">
        <h1>Verify your email</h1>
        <p className="auth-subtitle">
          Enter the code sent to <strong>{email}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <Field
            label="Verification code"
            id="verification-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Enter verification code"
            inputMode="numeric"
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
  );
}
