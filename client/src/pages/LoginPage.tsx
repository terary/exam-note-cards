import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/auth/me").then((response) => {
      if (!cancelled && response.ok) {
        navigate("/", { replace: true });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      const response = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError("That secret did not match.");
        return;
      }
      navigate("/", { replace: true });
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Sign in</h1>
        <p>Paste the access secret.</p>
      </header>
      <form className="thai-form login-form" onSubmit={onSubmit}>
        {error ? <div className="error-message">{error}</div> : null}
        <label className="field">
          <span className="label">Secret</span>
          <input
            className="line-input"
            type="password"
            name="password"
            autoComplete="current-password"
            spellCheck={false}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
          />
        </label>
        <button type="submit" disabled={submitting || password.length === 0}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
