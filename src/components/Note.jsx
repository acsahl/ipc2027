import { useState } from "react";
import { useStore } from "../lib/store.jsx";

export default function Note({ date, openAuth }) {
  const { user, notes, saveNote } = useStore();
  const saved = notes[date];
  const [text, setText] = useState(saved?.text || "");
  const [shared, setShared] = useState(saved?.shared || false);
  const [status, setStatus] = useState("");

  if (!user) {
    return (
      <p className="muted note-prompt">
        <button className="link" onClick={() => openAuth("register")}>Join</button> to keep notes on what you read.
      </p>
    );
  }
  const changed = text.trim() !== (saved?.text || "") || (Boolean(text.trim()) && shared !== (saved?.shared || false));

  async function submit(e) {
    e.preventDefault();
    setStatus("Saving…");
    try {
      await saveNote(date, text, shared);
      setStatus("Saved");
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <form className="note" onSubmit={submit}>
      <label htmlFor="note">What stood out?</label>
      <textarea id="note" rows="3" maxLength="2000" value={text} onChange={(e) => { setText(e.target.value); setStatus(""); }} />
      <div className="row">
        <label className="check">
          <input type="checkbox" checked={shared} onChange={(e) => { setShared(e.target.checked); setStatus(""); }} />
          Share with the group
        </label>
        <button className="secondary" disabled={!changed}>Save</button>
      </div>
      <p className="muted" role="status">{status}</p>
    </form>
  );
}
