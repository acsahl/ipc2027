import { useEffect, useState } from "react";
import { shortDate } from "../lib/dates.js";
import { api, useStore } from "../lib/store.jsx";
import { readingFor } from "../../shared/plan.js";

const list = new Intl.ListFormat("en", { type: "conjunction" });

export default function Group({ today, openAuth }) {
  const { user, checking } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!user) return setData(null);
    let current = true;
    setError("");
    api("GET", `group?date=${today}`).then((d) => current && setData(d), (e) => current && setError(e.message));
    return () => { current = false; };
  }, [user, today, tries]);

  if (checking) return <div className="page"><h1>Reading together</h1></div>;
  if (!user) {
    return (
      <div className="page">
        <h1>Reading together</h1>
        <p>See who has read today, share what stood out and cheer each other on. Only members can see names and notes.</p>
        <button className="primary" onClick={() => openAuth("register")}>Join the group</button>
        <button className="secondary" onClick={() => openAuth("login")}>Sign in</button>
      </div>
    );
  }

  async function cheer(member) {
    const flip = (on) => setData((d) => ({ ...d, members: d.members.map((m) => (m.id === member.id ? { ...m, cheered: on } : m)) }));
    setError("");
    flip(!member.cheered);
    try {
      await api("PUT", "cheer", { to: member.id, date: today, on: !member.cheered });
    } catch (e) {
      flip(member.cheered);
      setError(e.message);
    }
  }

  const done = data?.members.filter((m) => m.done).length;
  return (
    <div className="page">
      <h1>Reading together</h1>
      {error && <p role="alert" className="error">{error} {!data && <button className="link" onClick={() => setTries(tries + 1)}>Try again</button>}</p>}
      {!data && !error && <p className="muted" role="status">Finding everyone…</p>}
      {data && (
        <>
          <p className="muted">{done} of {data.members.length} {data.members.length === 1 ? "reader has" : "readers have"} finished today</p>
          {data.cheersForMe.length > 0 && <p className="cheers">{list.format(data.cheersForMe)} encouraged you today.</p>}
          <ul className="members">
            {data.members.map((m) => (
              <li key={m.id}>
                <span className={`avatar ${m.done ? "done" : ""}`} aria-hidden="true">{[...m.name][0].toUpperCase()}</span>
                <div>
                  <strong>{m.name}{m.you && " (you)"}</strong>
                  <span className="muted">
                    {m.done ? "Read today" : m.read ? `${m.read} of ${m.total} chapters today` : "Not yet today"}
                    {m.streak > 1 && `, ${m.streak} days in a row`}
                  </span>
                  <span className="week" aria-hidden="true">
                    {m.week.map((w, i) => <i key={i} className={w === null ? "none" : w === 1 ? "full" : w > 0 ? "part" : ""} />)}
                  </span>
                </div>
                {!m.you && <button className="secondary small" aria-pressed={m.cheered} aria-label={`Encourage ${m.name}`} onClick={() => cheer(m)}>{m.cheered ? "Sent" : "Encourage"}</button>}
              </li>
            ))}
          </ul>
          <h2>Shared notes</h2>
          {data.notes.length === 0 && <p className="muted">No notes yet. Share one from today’s reading.</p>}
          <ul className="notes">
            {data.notes.map((n) => (
              <li key={n.id}>
                <strong>{n.name}</strong> <a href={`#/day/${n.date}`}>{readingFor(n.date)?.reference}</a>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
