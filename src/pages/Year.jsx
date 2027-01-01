import { Fragment, useState } from "react";
import { Check } from "../components/Icons.jsx";
import PlanTabs from "../components/PlanTabs.jsx";
import { shortDate } from "../lib/dates.js";
import { useStore } from "../lib/store.jsx";
import { ALL_CHAPTERS, BOOKS, SECTIONS, bookDates, chaptersOf, isRead } from "../../shared/books.js";

function when(book) {
  const days = bookDates(book);
  if (!days.length) return null;
  const [first, last] = [shortDate(days[0]), shortDate(days.at(-1))];
  if (first === last) return first;
  return first.slice(0, 3) === last.slice(0, 3) ? `${first}–${last.slice(4)}` : `${first} – ${last}`;
}

export default function Year() {
  const { progress, extra, setChapters, checking } = useStore();
  const [open, setOpen] = useState(null);
  const [cleared, setCleared] = useState(null);
  const readIn = (book) => chaptersOf(book).filter((c) => isRead(c, { progress, extra }));

  const names = Object.keys(BOOKS);
  const counts = Object.fromEntries(names.map((b) => [b, readIn(b).length]));
  const chapters = names.reduce((n, b) => n + counts[b], 0);
  const finished = names.filter((b) => counts[b] === BOOKS[b]).length;

  const clear = async (book) => {
    const list = readIn(book);
    if (await setChapters(list, false)) setCleared({ book, list });
  };
  const undo = () => {
    setChapters(cleared.list, true);
    setCleared(null);
  };

  return (
    <div className="page year-page">
      <h1>Plan</h1>
      <PlanTabs year />
      <div className="row">
        <h2>{chapters.toLocaleString("en-US")} of {ALL_CHAPTERS.size.toLocaleString("en-US")} chapters</h2>
        <span className="muted">{finished} of {names.length} books</span>
      </div>
      <div className="total" aria-hidden="true"><i style={{ width: `${(chapters / ALL_CHAPTERS.size) * 100}%` }} /></div>
      <p className="muted">Open a book to check off its chapters.</p>
      {SECTIONS.map(({ title, books }) => (
        <section key={title}>
          <h2 className="books-title">{title}</h2>
          <ul className="books">
            {Object.entries(books).map(([book, total]) => {
              const read = counts[book];
              const done = read === total;
              return (
                <Fragment key={book}>
                  <li>
                    <button className={done ? "read" : ""} aria-expanded={open === book} onClick={() => { setOpen(open === book ? null : book); setCleared(null); }}>
                      <span>
                        <b>{book}</b>
                        <small>{done ? "Read" : read ? `${read} of ${total} chapters` : when(book) || `${total} ${total === 1 ? "chapter" : "chapters"}`}</small>
                      </span>
                      {done && <span className="tick"><Check /></span>}
                      {read > 0 && !done && <i style={{ width: `${(read / total) * 100}%` }} />}
                    </button>
                  </li>
                  {open === book && (
                    <li className="open-book">
                      <div className="row">
                        <h3>{book}</h3>
                        {read > 0 && <button className="link" onClick={() => clear(book)}>Clear</button>}
                      </div>
                      <div className="numbers">
                        {chaptersOf(book).map((c, i) => {
                          const on = isRead(c, { progress, extra });
                          return <button key={c} aria-pressed={on} aria-label={`${c} read`} disabled={checking} onClick={() => { setCleared(null); setChapters([c], !on); }}>{i + 1}</button>;
                        })}
                      </div>
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="undo" role="status">
        {cleared && <><span>{cleared.book} is cleared.</span><button className="link" onClick={undo}>Undo</button></>}
      </div>
    </div>
  );
}
