import { useState } from "react";

const API_BASE = "https://login-sign-up-backend.onrender.com/pages";

export default function App() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverMsg, setServerMsg] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
 
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
 
  const isLogin = mode === "login";
 
  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: null }));
  }
 
  function validate() {
    const next = {};
    if (!isLogin && !form.name.trim()) next.name = "Tell us your name.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "That email doesn't look right.";
    if (!form.password) next.password = "Password is required.";
    else if (!isLogin && form.password.length < 8) next.password = "Use at least 8 characters.";
    if (!isLogin && form.confirm !== form.password) next.confirm = "Passwords don't match.";
    return next;
  }
 
  async function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length > 0) return;
 
    setLoading(true);
    try {
      const endpoint = isLogin ? "/login" : "/register";
      const body = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
 
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
 
      // The backend sometimes responds with a JSON object ({ msg, token })
      // and sometimes with a plain string ("Password is incorrect"), so both
      // shapes are handled rather than assuming consistent JSON.
      const raw = await res.text();
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = { msg: raw };
      }
 
      const message = parsed?.msg || (typeof parsed === "string" ? parsed : "Something went wrong.");
      const failed =
        /incorrect|not registered|already exist|not authorized/i.test(message);
 
      if (failed) {
        setServerError(message);
      } else {
        if (parsed?.token) {
          localStorage.setItem("token", parsed.token);
        }
        setServerMsg(message);
        setSubmitted(true);
      }
    } catch (err) {
      setServerError("Couldn't reach the server. Is it running on port 4000?");
    } finally {
      setLoading(false);
    }
  }
 
  function switchMode(next) {
    setMode(next);
    setErrors({});
    setServerError("");
    setSubmitted(false);
  }
 
  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <div className="auth-side-inner">
          <span className="eyebrow">Welcome</span>
          <h1>
            Glad you're<br />here.
          </h1>
          <span className="grow-line" aria-hidden="true" />
          <p className="side-copy">
            Sign in to pick up where you left off, or create an account to
            get started in under a minute.
          </p>
          <div className="side-quote">
            <p>
              "Clean, fast, and didn't ask for fifteen things before
              letting me in."
            </p>
            <span>— A happy user</span>
          </div>
        </div>
        <div className="side-grain" aria-hidden="true" />
        <svg className="side-rings" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="470" cy="110" r="190" fill="none" stroke="#c2410c" strokeWidth="1.5" opacity="0.35" />
          <circle cx="470" cy="110" r="130" fill="none" stroke="#c2410c" strokeWidth="1.5" opacity="0.5" />
          <circle cx="470" cy="110" r="70" fill="none" stroke="#c2410c" strokeWidth="1.5" opacity="0.7" />
          <circle cx="470" cy="110" r="6" fill="#c2410c" opacity="0.9" />
          <circle cx="80" cy="540" r="110" fill="none" stroke="#c2410c" strokeWidth="1" opacity="0.2" />
          <circle cx="80" cy="540" r="60" fill="none" stroke="#c2410c" strokeWidth="1" opacity="0.3" />
        </svg>
      </aside>
 
      <main className="auth-main">
        <div className="auth-card">
          <div className="mode-switch" role="tablist" aria-label="Choose login or signup">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={isLogin ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={!isLogin ? "active" : ""}
              onClick={() => switchMode("signup")}
            >
              Sign up
            </button>
            <span className={`mode-indicator ${isLogin ? "left" : "right"}`} aria-hidden="true" />
          </div>
 
          <header className="card-head">
            <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
            <p>
              {isLogin
                ? "Enter your details to log in."
                : "Takes less than a minute."}
            </p>
          </header>
 
          {submitted ? (
            <div className="success-state">
              <div className="success-badge">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="check-icon">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3>{isLogin ? "Logged in" : "Account created"}</h3>
              <p>{serverMsg || (isLogin ? "You're all set." : "Welcome aboard.")}</p>
              <button type="button" className="ghost-btn" onClick={() => switchMode("login")}>
                {isLogin ? "Back to form" : "Go to log in"}
              </button>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {serverError && <div className="server-error">{serverError}</div>}
 
              {!isLogin && (
                <Field
                  label="Full name"
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(v) => update("name", v)}
                  error={errors.name}
                  autoComplete="name"
                />
              )}
 
              <Field
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(v) => update("email", v)}
                error={errors.email}
                autoComplete="email"
              />
 
              <Field
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder={isLogin ? "••••••••" : "At least 8 characters"}
                value={form.password}
                onChange={(v) => update("password", v)}
                error={errors.password}
                autoComplete={isLogin ? "current-password" : "new-password"}
                toggle={{ visible: showPassword, onToggle: () => setShowPassword((s) => !s) }}
              />
 
              {!isLogin && (
                <Field
                  label="Confirm password"
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.confirm}
                  onChange={(v) => update("confirm", v)}
                  error={errors.confirm}
                  autoComplete="new-password"
                  toggle={{ visible: showConfirm, onToggle: () => setShowConfirm((s) => !s) }}
                />
              )}
 
              {isLogin && (
                <div className="form-meta">
                  <label className="remember">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <button type="button" className="link-btn">
                    Forgot password?
                  </button>
                </div>
              )}
 
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
              </button>
 
              <p className="switch-line">
                {isLogin ? "New here?" : "Already have an account?"}{" "}
                <button type="button" className="link-btn" onClick={() => switchMode(isLogin ? "signup" : "login")}>
                  {isLogin ? "Create an account" : "Log in instead"}
                </button>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
 
function Field({ label, type, placeholder, value, onChange, error, autoComplete, toggle }) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span className="field-label">{label}</span>
      <div className="field-input-wrap">
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
        />
        {toggle && (
          <button
            type="button"
            className="toggle-visibility"
            onClick={toggle.onToggle}
            aria-label={toggle.visible ? "Hide password" : "Show password"}
            tabIndex={-1}
          >
            {toggle.visible ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 4.22-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}