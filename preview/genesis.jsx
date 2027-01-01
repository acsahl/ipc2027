// A page for looking through the Genesis picture. Not part of the site.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Genesis from "../src/scenes/Genesis.jsx";
import { DAYS } from "../src/scenes/genesis-days.js";
import "./genesis.css";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LAST = DAYS.length;

function App() {
  const [day, setDay] = useState(LAST);
  const [playing, setPlaying] = useState(false);
  const [close, setClose] = useState(false);
  const [paused, setPaused] = useState(calm);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (day < LAST ? setDay(day + 1) : setPlaying(false)), day === 0 ? 2200 : day === 1 ? 5200 : 4000);
    return () => clearTimeout(timer);
  }, [playing, day]);
  const show = (n) => { setPlaying(false); setDay(n); };
  const play = () => {
    if (!playing && day === LAST) setDay(0);
    setPlaying(!playing);
  };
  const d = DAYS[day - 1];
  return (
    <main>
      <div className="frame"><Genesis done={DAYS.map((_, i) => i + 1).slice(0, day)} light={day / LAST} focus={close && day ? day : 0} paused={paused} /></div>
      <div className="side">
        <div className="now" aria-live={playing ? "off" : "polite"}>
          <p>{d ? `January ${day}` : "Before January 1"}</p>
          <h1>{d ? d.title : "Without form, and void"}</h1>
          <p>{d ? d.ref : "Genesis 1:2"}</p>
          <p className="adds">{d ? d.adds : "The picture starts as dark water."}</p>
        </div>
        <div className="controls">
          <button className="play" onClick={play}>{playing ? "Stop" : day === LAST ? "Watch it build" : "Play from here"}</button>
          <button aria-label="Previous day" disabled={day === 0} onClick={() => show(day - 1)}>‹</button>
          <button aria-label="Next day" disabled={day === LAST} onClick={() => show(day + 1)}>›</button>
        </div>
        <div className="controls">
          <button aria-pressed={close} onClick={() => setClose(!close)}>{close ? "See whole picture" : "Look closer"}</button>
          <button aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
        </div>
        <ol>{DAYS.map((x, i) => <li key={x.ref}><button aria-current={day === i + 1} className={day > i ? "in" : ""} onClick={() => { show(i + 1); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }}><span>{i + 1}</span>{x.title}</button></li>)}</ol>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
