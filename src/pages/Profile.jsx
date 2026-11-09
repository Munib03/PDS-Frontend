import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useAuthStore from "../stores/authStore";
import { getCurrentUser, updateProfile } from "../api/users";
import '../styles/profile.css';


const FIELDS = ["firstname", "lastname"];

function idFromToken(token) {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    return (
      json.id ?? json.userId ?? json.user_id ?? json._id ?? json.sub ?? null
    );
  } catch {
    return null;
  }
}

function idFromUser(user) {
  return user?.id ?? user?._id ?? user?.userId ?? null;
}

function valuesFromUser(user) {
  return {
    firstname: user?.firstname || user?.firstName || "",
    lastname: user?.lastname || user?.lastName || "",
    email: user?.email || "",
  };
}

function userFromResponse(response) {
  return (
    response?.user || response?.data?.user || response?.data || response || {}
  );
}

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function formatMonth(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function Icon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "lock") {
    return (
      <svg {...props}>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
    );
  }

  if (name === "eye") {
    return (
      <svg {...props} width={18} height={18}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  if (name === "eye-off") {
    return (
      <svg {...props} width={18} height={18}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M4 4l16 16" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
    </svg>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  disabled,
  invalid,
  children,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="pf-field">
      <label htmlFor={id}>{label}</label>

      <div
        className={
          invalid ? "pf-password-wrap pf-password-invalid" : "pf-password-wrap"
        }
      >
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="new-password"
          disabled={disabled}
          aria-invalid={invalid}
        />

        <button
          className="pf-password-toggle"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
        >
          <Icon name={visible ? "eye-off" : "eye"} />
        </button>
      </div>

      {children}
    </div>
  );
}

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [userId, setUserId] = useState(
    () => idFromUser(user) ?? idFromToken(token),
  );
  const [saved, setSaved] = useState(() => valuesFromUser(user));
  const [form, setForm] = useState(() => valuesFromUser(user));
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await getCurrentUser();
        const stored = userFromResponse(response);

        if (!active) return;

        const storedId = idFromUser(stored) ?? userId;
        const mergedUser = { ...user, ...stored, id: storedId };
        const values = valuesFromUser(mergedUser);

        setUserId(storedId);
        setSaved(values);
        setForm(values);
        setAuth(token, mergedUser);
      } catch (error) {
        if (active) {
          toast.error(errorMessage(error, "Unable to load your profile."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const changes = FIELDS.reduce((result, name) => {
    const value = form[name].trim();

    if (value !== saved[name]) result[name] = value;

    return result;
  }, {});

  if (newPassword) changes.password = newPassword;

  const hasChanges = Object.keys(changes).length > 0;
  const passwordsMismatch = newPassword !== confirmPassword;
  const showMismatch = Boolean(confirmPassword) && passwordsMismatch;
  const showMatch =
    Boolean(newPassword) && Boolean(confirmPassword) && !passwordsMismatch;

  const fullName = `${saved.firstname} ${saved.lastname}`.trim() || "Your name";

  const initials =
    `${saved.firstname.charAt(0)}${saved.lastname.charAt(0)}`.toUpperCase() ||
    (saved.email.charAt(0) || "U").toUpperCase();

  const memberSince = formatMonth(user?.created_at || user?.createdAt);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!hasChanges || saving || loading) return;

    if (!userId) {
      toast.error("Unable to find your account. Please log in again.");
      return;
    }

    if (changes.password && changes.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (passwordsMismatch) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile(userId, changes);
      const updatedUser = userFromResponse(response);

      const { password, ...profileChanges } = changes;

      const mergedUser = {
        ...user,
        id: userId,
        ...profileChanges,
        ...(idFromUser(updatedUser) ? updatedUser : {}),
      };

      setAuth(token, mergedUser);

      const nextValues = valuesFromUser(mergedUser);

      setSaved(nextValues);
      setForm(nextValues);
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Profile updated");
    } catch (error) {
      toast.error(errorMessage(error, "Unable to update your profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="pf-page">
      <div className="pf-shell">
        <section className="pf-banner" aria-label="Account summary">
          <div className="pf-cover" aria-hidden="true" />

          <div className="pf-identity">
            <div className="pf-avatar">{loading ? "" : initials}</div>

            <div className="pf-identity-text">
              <h1>{loading ? "Loading..." : fullName}</h1>
              <p>{saved.email}</p>
            </div>

            <div className="pf-badges">
              <span className="pf-badge">Personal account</span>
              {memberSince && (
                <span className="pf-badge pf-badge-soft">
                  Member since {memberSince}
                </span>
              )}
            </div>
          </div>
        </section>

        <form className="pf-form" onSubmit={handleSubmit}>
          <section className="pf-card">
            <header className="pf-card-head">
              <span className="pf-card-icon">
                <Icon name="user" />
              </span>
              <div>
                <h2>Personal information</h2>
                <p>Update the details connected to your account.</p>
              </div>
            </header>

            <div className="pf-grid">
              <div className="pf-field">
                <label htmlFor="firstname">First name</label>
                <input
                  id="firstname"
                  name="firstname"
                  value={form.firstname}
                  onChange={handleChange}
                  placeholder="Enter your first name"
                  autoComplete="given-name"
                  disabled={loading}
                />
              </div>

              <div className="pf-field">
                <label htmlFor="lastname">Last name</label>
                <input
                  id="lastname"
                  name="lastname"
                  value={form.lastname}
                  onChange={handleChange}
                  placeholder="Enter your last name"
                  autoComplete="family-name"
                  disabled={loading}
                />
              </div>

              <div className="pf-field pf-full">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  autoComplete="email"
                  disabled
                  readOnly
                />
                <small className="pf-hint pf-hint-muted">
                  Email cannot be changed.
                </small>
              </div>
            </div>
          </section>

          <section className="pf-card">
            <header className="pf-card-head">
              <span className="pf-card-icon">
                <Icon name="lock" />
              </span>
              <div>
                <h2>Password</h2>
                <p>Leave both fields blank if you do not want to change it.</p>
              </div>
            </header>

            <div className="pf-grid">
              <PasswordField
                id="new-password"
                label="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="At least 8 characters"
                disabled={loading}
              />

              <PasswordField
                id="confirm-password"
                label="Confirm password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat the new password"
                disabled={loading}
                invalid={showMismatch}
              >
                {showMismatch && (
                  <small className="pf-hint pf-hint-error" role="alert">
                    Passwords do not match.
                  </small>
                )}

                {showMatch && (
                  <small className="pf-hint pf-hint-success">
                    Passwords match.
                  </small>
                )}
              </PasswordField>
            </div>
          </section>

          <div className="pf-actions">
            <button
              className="primary-button"
              type="submit"
              disabled={!hasChanges || saving || loading || passwordsMismatch}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
