// January's design: the sun climbs as the day's chapters are read.
const STAGES = [
  { sky: ["#141a33", "#2b3158", "#5d4a73"], sun: "#ffcf9a", y: 440, far: "#39365c", near: "#262a48" },
  { sky: ["#252c55", "#6a4d78", "#dd8a72"], sun: "#ffd9a8", y: 262, far: "#7d5272", near: "#453a5e" },
  { sky: ["#f0c3ae", "#f6cfa6", "#fbdf9f"], sun: "#fff0cc", y: 232, far: "#c98a84", near: "#7d5a6c", day: true },
  { sky: ["#bcd6e2", "#e9e2cd", "#fbe3a8"], sun: "#fff8e2", y: 212, far: "#8ea9ac", near: "#55747c", day: true },
  { sky: ["#9fcbe4", "#cfe5ec", "#f3eed9"], sun: "#ffffff", y: 186, far: "#7ba6b0", near: "#467380", day: true },
];

export default function MorningLight({ read, total, children }) {
  const step = read === 0 ? 0 : read === total ? 4 : Math.min(3, Math.max(1, Math.round((read / total) * 4)));
  const s = STAGES[step];
  return (
    <section className={`hero ${s.day ? "hero-day" : ""}`} style={{ background: `linear-gradient(${s.sky[0]}, ${s.sky[1]} 52%, ${s.sky[2]} 85%)` }}>
      <svg className="hero-art" viewBox="0 0 390 396" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#fff3d6" stopOpacity="0.85" />
            <stop offset="0.35" stopColor="#ffdca6" stopOpacity="0.35" />
            <stop offset="1" stopColor="#ffdca6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="sun" style={{ transform: `translateY(${s.y}px)` }}>
          <circle cx="292" cy="0" r="150" fill="url(#glow)" />
          <circle cx="292" cy="0" r="31" fill={s.sun} />
        </g>
        <path className="ridge" fill={s.far} d="M0 300l46-34 34 20 58-52 44 38 30-18 62 44 48-30 68 36v92H0z" />
        <path className="ridge" fill={s.near} d="M0 334l60-30 52 24 70-40 58 42 46-20 104 36v50H0z" />
        <path fill="var(--land)" d="M0 366c60-26 110-18 170-4s140 2 220-18v53H0z" />
      </svg>
      <div className="hero-text">{children}</div>
    </section>
  );
}
