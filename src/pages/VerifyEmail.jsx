import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import { Input } from "../components/ui/input"
import { Button } from "../components/ui/button"
import { verifyEmail } from "../api/auth"
import useAuthStore from "../stores/authStore"

export default function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()
  const setAuth = useAuthStore((state) => state.setAuth)
  const email = new URLSearchParams(location.search).get("email") || ""

  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleVerify(event) {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const data = await verifyEmail({ email, code })
      setAuth(data.token, data.user)
      navigate("/dashboard")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Invalid verification code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <Dialog open={true} onOpenChange={() => navigate("/signup")}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Check your email</DialogTitle>
            <DialogDescription>
              Enter the verification code sent to {email}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleVerify} className="auth-form">
            <label htmlFor="verification-code">Verification code</label>
            <Input
              id="verification-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Enter your code"
              inputMode="numeric"
              required
            />

            {error && <p className="form-error">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify email"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  )
}