import { useState } from "react";
import { Check } from "../components/Icons.jsx";
import PlanTabs from "../components/PlanTabs.jsx";
import { shortDate } from "../lib/dates.js";
import { useStore } from "../lib/store.jsx";
import { BOOKS, SECTIONS, bookState } from "../../shared/books.js";

const ALL = Object.keys(BOOKS);

function dates(days) {
  const [first, last] = [shortDate(days[0].date), shortDate(days.at(-1).date)];
  if (first === last) return first;
  return first.slice(0, 3) === last.slice(0, 3) ? `${first}–${last.slice(4)}` : `${first} – ${last}`;
}

export default function Year() {
  const { progress, books, setBook, checking } = useStore();
  const [last, setLast] = useState(null);
  const finished = ALL.filter((b) => bookState(b, progress, books).done).length;

  const toggle = async (book, s) => {
    setLast(null);
    const planned = s.days.flatMap((d) => d.chapters);
    // A book without all its dates yet is remembered as checked off by hand.
    const to = s.done ? { chapters: [], checked: false } : { chapters: planned, checked: planned.length < s.total };
    const was = await setBook(book, to);
    if (was) setLast({ book, was, done: !s.done });
  };
  const undo = () => {
    setBook(last.book, last.was);
    setLast(null);
  };

  return (
    <div className="page year-page">
      <h1>Plan</h1>
      <PlanTabs year />
      <div className="row">
        <h2>{finished} of {ALL.length} books read</h2>
        <span className="muted">Tap a book to check it off</span>
      </div>
      <div className="total" aria-hidden="true"><i style={{ width: `${(finished / ALL.length) * 100}%` }} /></div>
      {SECTIONS.map(({ title, books: list }) => (
        <section key={title}>
          <h2 className="books-title">{title}</h2>
          <ul className="books">
            {Object.keys(list).map((book) => {
              const s = bookState(book, progress, books);
              const some = !s.done && s.read > 0;
              return (
                <li key={book}>
                  <button aria-pressed={s.done} disabled={checking} onClick={() => toggle(book, s)}>
                    <span>
                      <b>{book}</b>
                      <small>{some ? `${s.read} of ${s.total} chapters` : s.days.length ? dates(s.days) : `${s.total} ${s.total === 1 ? "chapter" : "chapters"}`}</small>
                    </span>
                    <span className="tick">{s.done && <Check />}</span>
                    {some && <i style={{ width: `${(s.read / s.total) * 100}%` }} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="undo" role="status">
        {last && <><span>{last.done ? `${last.book} is checked off.` : `${last.book} is unchecked.`}</span><button className="link" onClick={undo}>Undo</button></>}
      </div>
    </div>
  );
}
