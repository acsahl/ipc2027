import { useEffect, useState } from "react";
import { bookDays } from "../../shared/plan.js";
import { useStore } from "../lib/store.jsx";
import Genesis from "../scenes/Genesis.jsx";
import { DAYS } from "../scenes/genesis-days.js";

const SEEN = "ipc2027.genesis";
const MOTION = "ipc2027.motion";
const PHONE_HEIGHT = 780;
const PLAN = bookDays("Genesis");
const CHAPTERS = PLAN.reduce((n, d) => n + d.chapters.length, 0);

const load = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Without storage, the choice lasts until the page is closed.
  }
};

// One picture for all of Genesis. A day's piece appears once its chapters are read.
export default function BookPicture({ date }) {
  const { progress } = useStore();
  const has = (d, c) => (progress[d.date] || []).includes(c);
  const done = PLAN.flatMap((d, i) => (d.chapters.every((c) => has(d, c)) ? [i + 1] : []));
  const light = PLAN.reduce((n, d) => n + d.chapters.filter((c) => has(d, c)).length, 0) / CHAPTERS;
  const key = done.join();

  // Open on the picture as it was last seen, so a day just read can be watched arriving.
  const [shown, setShown] = useState(() => (load(SEEN) || []).filter((n) => done.includes(n)));
  useEffect(() => {
    const timer = setTimeout(() => {
      setShown(done);
      save(SEEN, done);
    }, 500);
    return () => clearTimeout(timer);
  }, [key]);

  const [phone, setPhone] = useState(() => matchMedia("(max-width: 799px)").matches);
  const [close, setClose] = useState(phone);
  const [paused, setPaused] = useState(() => load(MOTION) === false);
  useEffect(() => {
    const query = matchMedia("(max-width: 799px)");
    const change = () => setPhone(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const day = PLAN.findIndex((d) => d.date === date) + 1;
  const caption = done.length === DAYS.length ? `${DAYS[day - 1].adds} The Genesis picture is finished.`
    : done.includes(day) ? DAYS[day - 1].adds
    : `Read ${DAYS[day - 1].ref} to add to the picture.`;
  return (
    <figure className="picture">
      <div className="picture-frame">
        <Genesis done={shown} light={light} focus={close ? day : 0} height={phone && close ? PHONE_HEIGHT : undefined} paused={paused} />
      </div>
      <div className="picture-buttons">
        {!still && (
          <button aria-label={paused ? "Resume motion" : "Pause motion"} onClick={() => { setPaused(!paused); save(MOTION, paused); }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d={paused ? "M3 1l10 6-10 6z" : "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"} /></svg>
          </button>
        )}
        <button onClick={() => setClose(!close)}>{close ? "Whole picture" : "Look closer"}</button>
      </div>
      <figcaption className="muted">{caption}</figcaption>
    </figure>
  );
}
