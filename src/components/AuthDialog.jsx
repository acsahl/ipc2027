import { useEffect, useRef, useState } from "react";
import { useStore } from "../lib/store.jsx";

export default function AuthDialog({ mode, setMode, onClose }) {
  const { login, register } = useStore();
  const ref = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const joining = mode === "register";

  useEffect(() => {
    ref.current.showModal();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await (joining ? register : login)(Object.fromEntries(new FormData(e.currentTarget)));
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="auth-title">
      <form onSubmit={submit}>
        <div className="row">
          <h2 id="auth-title">{joining ? "Join the reading" : "Welcome back"}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>×</button>
        </div>
        <p className="muted">{joining ? "Save your progress and read along with the group." : "Sign in to pick up where you left off."}</p>
        {joining && (
          <label>
            Name
            <input name="name" required maxLength="40" autoComplete="name" />
            <small>Other members see this.</small>
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required maxLength="254" autoComplete="email" />
        </label>
        <label>
          Password
          <input name="password" type="password" required minLength={joining ? 8 : undefined} autoComplete={joining ? "new-password" : "current-password"} />
          {joining && <small>At least 8 characters.</small>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? "One moment…" : joining ? "Create account" : "Sign in"}</button>
        <button type="button" className="link" onClick={() => { setError(""); setMode(joining ? "login" : "register"); }}>
          {joining ? "I already have an account" : "I'm new here"}
        </button>
      </form>
    </dialog>
  );
}
