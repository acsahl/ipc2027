import { useEffect, useState } from "react";
import { go, readPath } from "../lib/route.js";
import { useStore } from "../lib/store.jsx";
import { shortDate } from "../lib/dates.js";
import { readingFor, splitChapter } from "../../shared/plan.js";

const SIZES = [18, 21, 25];
const books = new Map();

function loadBook(book) {
  if (!books.has(book)) {
    const loading = fetch(`/bible/${book.replaceAll(" ", "-")}.json`).then((r) => {
      if (!r.ok) throw new Error("missing");
      return r.json();
    });
    loading.catch(() => books.delete(book));
    books.set(book, loading);
  }
  return books.get(book);
}

export default function Read({ date, slug }) {
  const { progress, setRead } = useStore();
  const plan = readingFor(date);
  const index = plan ? plan.chapters.findIndex((c) => c.replaceAll(" ", "-") === slug) : -1;
  const chapter = plan?.chapters[index];
  const [verses, setVerses] = useState(null);
  const [failed, setFailed] = useState(0);
  const [size, setSize] = useState(() => Number(localStorage.getItem("ipc2027.size")) || 0);

  useEffect(() => {
    if (!chapter) return;
    let current = true;
    setVerses(null);
    const { book, number } = splitChapter(chapter);
    loadBook(book).then(
      (chapters) => current && setVerses(chapters[number - 1]),
      () => current && setVerses("failed"),
    );
    return () => { current = false; };
  }, [chapter, failed]);

  if (!chapter) {
    return <div className="page"><h1>That chapter isn’t in the plan</h1><a className="secondary" href="#/">Go to today</a></div>;
  }

  const done = (progress[date] || []).includes(chapter);
  const next = plan.chapters[index + 1];
  const resize = () => {
    const s = (size + 1) % SIZES.length;
    setSize(s);
    localStorage.setItem("ipc2027.size", s);
  };
  const finish = () => {
    if (!done) setRead(date, chapter, true);
    go(next ? readPath(date, next) : `day/${date}`);
  };

  return (
    <article className="page reader">
      <div className="row">
        <a href={`#/day/${date}`}>‹ {shortDate(date)}</a>
        <span className="muted">{index + 1} of {plan.chapters.length}</span>
        <button className="icon-button" aria-label="Change text size" onClick={resize}>Aa</button>
      </div>
      <h1>{chapter}</h1>
      <p className="muted">King James Version</p>
      {verses === null && <p className="muted" role="status">Opening the chapter…</p>}
      {verses === "failed" && (
        <p role="alert">The chapter didn’t load. <button className="link" onClick={() => setFailed(failed + 1)}>Try again</button></p>
      )}
      {Array.isArray(verses) && (
        <>
          <div className="verses" style={{ fontSize: SIZES[size] }}>
            {verses.map((v, i) => <p key={i}><sup>{i + 1}</sup>{v}</p>)}
          </div>
          <button className="primary" onClick={finish}>
            {done ? (next ? `Go to ${next}` : "Back to the day") : next ? "Mark read and go to next" : "Mark read"}
          </button>
        </>
      )}
    </article>
  );
}
