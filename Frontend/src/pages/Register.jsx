import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contex/AuthContext";

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak" };
  if (score === 2) return { score: 2, label: "Fair" };
  return { score: 3, label: "Strong" };
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const updateField = (field) => (e) => {
    if (error) setError("");
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setBusy(true);
    try {
      await register(form.username.trim(), form.email.trim(), form.password);
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-ambient" aria-hidden="true" />

      <form className="auth-card" onSubmit={submit} noValidate>
        <div className="auth-header">
          <div className="auth-logo" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            </svg>
          </div>
          <h1>Create account</h1>
          <p>Start building your personal music library.</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="reg-username">Username</label>
          <div className="auth-input-wrap">
            <input
              id="reg-username"
              type="text"
              placeholder="Ex. JoJo"
              autoComplete="username"
              value={form.username}
              onChange={updateField("username")}
              minLength={3}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="reg-email">Email address</label>
          <div className="auth-input-wrap">
            <input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={updateField("email")}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="reg-password">Password</label>
          <div className="auth-input-wrap">
            <input
              id="reg-password"
              type="password"
              placeholder="At least 6 characters"
              autoComplete="new-password"
              value={form.password}
              onChange={updateField("password")}
              minLength={6}
              required
            />
          </div>

          {form.password.length > 0 && (
            <div className="auth-strength">
              <div className="auth-strength-bars">
                <span className={strength.score >= 1 ? `level-${strength.score}` : ""} />
                <span className={strength.score >= 2 ? `level-${strength.score}` : ""} />
                <span className={strength.score >= 3 ? `level-${strength.score}` : ""} />
              </div>
              <small className={`strength-text level-${strength.score}`}>{strength.label}</small>
            </div>
          )}
        </div>

        <button type="submit" className="auth-submit-btn" disabled={busy}>
          {busy ? <span className="auth-spinner" /> : null}
          {busy ? "Creating account..." : "Create account"}
        </button>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </form>
    </div>
  );
}