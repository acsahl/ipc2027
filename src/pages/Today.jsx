import MorningLight from "../components/MorningLight.jsx";
import Note from "../components/Note.jsx";
import { Check } from "../components/Icons.jsx";
import { longDate, monthName, shortDate } from "../lib/dates.js";
import { go, readPath } from "../lib/route.js";
import { useStore } from "../lib/store.jsx";
import { YEAR, addDays, countRead, dayOfYear, missedDays, readingFor } from "../../shared/plan.js";

export default function Today({ date, today, openAuth }) {
  const { user, progress, setRead, checking } = useStore();
  const plan = readingFor(date);
  const total = plan?.chapters.length || 0;
  const read = countRead(progress, date);
  const next = plan?.chapters.find((c) => !(progress[date] || []).includes(c));
  const started = Object.keys(progress).length > 0;
  const missed = started && date === today ? missedDays(progress, today) : [];
  const prev = addDays(date, -1);
  const after = addDays(date, 1);

  return (
    <div className="today">
      <MorningLight read={read} total={total}>
        <div className="row">
          <span>{longDate(date)}</span>
          <span className="arrows">
            {prev >= `${YEAR}-01-01` && <a href={`#/day/${prev}`} aria-label={`Previous day, ${shortDate(prev)}`}>‹</a>}
            {after <= `${YEAR}-12-31` && <a href={`#/day/${after}`} aria-label={`Next day, ${shortDate(after)}`}>›</a>}
          </span>
        </div>
        <h1>{plan ? plan.reference : `${monthName(date)}’s plan is on its way`}</h1>
        <p>{plan ? `${plan.theme}. Day ${dayOfYear(date)} of 365` : "Check back soon."}</p>
      </MorningLight>

      <div className="panel">
        {plan && (
          <>
            <div className="row section-title">
              <h2>{date === today ? "Today’s chapters" : "Chapters"}</h2>
              <span className="muted">{read} of {total} read</span>
            </div>
            <ul className="chapters">
              {plan.chapters.map((chapter) => {
                const done = (progress[date] || []).includes(chapter);
                return (
                  <li key={chapter}>
                    <a href={`#/${readPath(date, chapter)}`}>{chapter}</a>
                    <button className="circle" aria-pressed={done} aria-label={`${chapter} read`} onClick={() => setRead(date, chapter, !done)}>
                      <span>{done && <Check />}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {next ? (
              <button className="primary" onClick={() => go(readPath(date, next))}>Read {next}</button>
            ) : (
              <p className="finished" role="status">{date === today ? "Today is read." : "This day is read."}</p>
            )}
          </>
        )}
        {date !== today && <a className="secondary" href="#/">Go to today</a>}
        {missed.length > 0 && (
          <p className="row muted">
            <span>{missed.length === 1 ? "1 day to catch up on" : `${missed.length} days to catch up on`}</span>
            <a href={`#/day/${missed[0]}`}>Start with {shortDate(missed[0])}</a>
          </p>
        )}
        {plan && !checking && <Note key={`${date}-${user?.id}`} date={date} openAuth={openAuth} />}
      </div>
    </div>
  );
}
