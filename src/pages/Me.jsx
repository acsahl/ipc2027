import { shortDate } from "../lib/dates.js";
import { useStore } from "../lib/store.jsx";
import { PLAN_DATES, YEAR, countRead, isComplete, readingFor, streak } from "../../shared/plan.js";

const MONTH_LETTERS = [..."JFMAMJJASOND"];

export default function Me({ today, openAuth }) {
  const { user, progress, notes, logout, checking } = useStore();
  const days = PLAN_DATES.filter((d) => isComplete(progress, d)).length;
  const chapters = PLAN_DATES.reduce((n, d) => n + countRead(progress, d), 0);
  const level = (d) => {
    const plan = readingFor(d);
    return plan ? Math.ceil((countRead(progress, d) / plan.chapters.length) * 3) : 0;
  };
  const noteDates = Object.keys(notes).sort().reverse();

  return (
    <div className="page">
      <h1>{user ? user.name : "Your year"}</h1>
      {!user && !checking && (
        <div className="card">
          <p>Your progress is only on this device. Join to keep it safe and read with the group.</p>
          <button className="primary" onClick={() => openAuth("register")}>Join</button>
          <button className="secondary" onClick={() => openAuth("login")}>Sign in</button>
        </div>
      )}
      <dl className="stats">
        <div><dd>{days}</dd><dt>{days === 1 ? "day read" : "days read"}</dt></div>
        <div><dd>{streak(progress, today)}</dd><dt>in a row</dt></div>
        <div><dd>{chapters}</dd><dt>{chapters === 1 ? "chapter" : "chapters"}</dt></div>
      </dl>
      <h2>{YEAR}, day by day</h2>
      <div className="year" role="img" aria-label={`${days} days read so far in ${YEAR}`}>
        {MONTH_LETTERS.map((letter, m) => (
          <div key={m}>
            <span>{letter}</span>
            {Array.from({ length: 31 }, (_, i) => {
              const d = `${YEAR}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
              if (i >= new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate()) return <i key={i} className="blank" />;
              return <i key={i} className={`l${level(d)} ${d === today ? "is-today" : ""} ${d > today ? "ahead" : ""}`} />;
            })}
          </div>
        ))}
      </div>
      {noteDates.length > 0 && (
        <>
          <h2>Your notes</h2>
          <ul className="notes">
            {noteDates.map((d) => (
              <li key={d}>
                <a href={`#/day/${d}`}>{readingFor(d)?.reference}</a> <span className="muted">{shortDate(d)}, {notes[d].shared ? "shared" : "private"}</span>
                <p>{notes[d].text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      {user && (
        <div className="row account">
          <span className="muted">{user.email}</span>
          <button className="secondary small" onClick={logout}>Sign out</button>
        </div>
      )}
    </div>
  );
}
