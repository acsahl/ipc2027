import { useState } from "react";
import PlanTabs from "../components/PlanTabs.jsx";
import { monthName, shortDate, weekday } from "../lib/dates.js";
import { useStore } from "../lib/store.jsx";
import { YEAR, countRead, isComplete, readingFor } from "../../shared/plan.js";

export default function Plan({ today }) {
  const { progress } = useStore();
  const [month, setMonth] = useState(today.startsWith(String(YEAR)) ? Number(today.slice(5, 7)) : 1);
  const mm = String(month).padStart(2, "0");
  const first = `${YEAR}-${mm}-01`;
  const length = new Date(Date.UTC(YEAR, month, 0)).getUTCDate();
  const dates = Array.from({ length }, (_, i) => `${YEAR}-${mm}-${String(i + 1).padStart(2, "0")}`);
  const theme = readingFor(first)?.theme;

  return (
    <div className="page">
      <h1>Plan</h1>
      <PlanTabs />
      <div className="row">
        <button className="icon-button" aria-label="Previous month" disabled={month === 1} onClick={() => setMonth(month - 1)}>‹</button>
        <h2 aria-live="polite">{monthName(first)} {YEAR}</h2>
        <button className="icon-button" aria-label="Next month" disabled={month === 12} onClick={() => setMonth(month + 1)}>›</button>
      </div>
      {theme ? (
        <>
          <p className="muted center">{theme}</p>
          <div className="calendar">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="muted" aria-hidden="true">{d}</span>)}
            {dates.map((d, i) => {
              const done = isComplete(progress, d);
              const some = !done && countRead(progress, d) > 0;
              return (
                <a
                  key={d}
                  href={`#/day/${d}`}
                  style={i === 0 ? { gridColumnStart: weekday(d) + 1 } : undefined}
                  className={`${done ? "done" : ""} ${some ? "some" : ""} ${d === today ? "is-today" : ""}`}
                  aria-label={`${shortDate(d)}, ${readingFor(d).reference}${done ? ", read" : some ? ", started" : ""}`}
                >
                  {i + 1}
                </a>
              );
            })}
          </div>
          <ul className="day-list">
            {dates.map((d) => (
              <li key={d}>
                <a href={`#/day/${d}`}>
                  <span className="muted">{shortDate(d)}</span>
                  <span>{readingFor(d).reference}</span>
                  <span className="state">{isComplete(progress, d) ? "Read" : ""}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="empty">The readings for {monthName(first)} haven’t been added yet.</p>
      )}
    </div>
  );
}
