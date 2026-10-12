import { useState } from "react"

export default function Profile() {
  const [form, setForm] = useState({
    firstName: "User",
    lastName: "",
    phone: "",
    email: "user@example.com",
    newPassword: "",
  })
  const [saved, setSaved] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setSaved(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSaved(true)
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim() || "User"
  const avatarLetter = form.firstName.charAt(0).toUpperCase() || "U"

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <p className="eyebrow">Account</p>
        <h1>Profile</h1>
        <p>Manage your personal information and account settings.</p>
      </header>

      <section className="profile-layout">
        <aside className="profile-summary-card">
          <div className="profile-large-avatar">{avatarLetter}</div>
          <h2>{fullName}</h2>
          <p>{form.email}</p>
          <span className="profile-role">Personal account</span>

          <div className="profile-summary-divider" />

          <div className="profile-completion-heading">
            <span>Profile completion</span>
            <strong>80%</strong>
          </div>
          <div className="profile-progress-track">
            <span className="profile-progress-value" />
          </div>
          <p className="profile-completion-text">
            Add your phone number and complete your profile details.
          </p>

          <div className="profile-account-status">
            <span className="profile-status-dot" />
            <span>
              <strong>Account active</strong>
              <small>Ready to check documents</small>
            </span>
          </div>
        </aside>

        <form className="profile-card" onSubmit={handleSubmit}>
          <div className="profile-card-heading">
            <h2>Personal information</h2>
            <p>Update the information connected to your account.</p>
          </div>

          <div className="profile-form-grid">
            <label>
              First name
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Enter your first name"
                required
              />
            </label>

            <label>
              Last name
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Enter your last name"
                required
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </label>

            <label className="profile-full-field">
              New password
              <input
                name="newPassword"
                type="password"
                value={form.newPassword}
                onChange={handleChange}
                placeholder="Enter a new password"
                minLength={8}
              />
              <small className="profile-help-text">
                Leave blank if you do not want to change your password.
              </small>
            </label>
          </div>

          <div className="profile-card-footer">
            {saved && <span className="profile-saved">Changes saved</span>}
            <button className="primary-button" type="submit">
              Save changes
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}