// The pieces the daily scenes are built from. Each is drawn with its foot at
// 0,0, so it can be placed with <At> and swayed or grown from the ground.
export const v = (c) => (/^(#|url|none)/.test(c) ? c : `var(--s-${c})`);

export const At = ({ x = 0, y = 0, s = 1, flip, r, children }) => (
  <g transform={`translate(${x} ${y})${r ? ` rotate(${r})` : ""} scale(${flip ? -s : s} ${s})`}>{children}</g>
);
// A looping movement: see "Daily scenes" in app.css. d is its length, w its head start.
export const Move = ({ k, d, w, children }) => (
  <g className={`mv mv-${k}`} style={{ ...(d && { "--d": `${d}s` }), ...(w && { "--w": `-${w}s` }) }}>{children}</g>
);
// Something a day adds to the picture once it's read. w is how long it waits its turn.
export const Part = ({ on, k = "fade", w = 0, children }) => <g className={`part part-${k}${on ? " on" : ""}`} style={w ? { "--in": `${w}s` } : undefined}>{children}</g>;

export const F = ({ d, c, o }) => <path d={d} fill={v(c)} opacity={o} />;
export const L = ({ d, c, w = 2, o }) => <path d={d} fill="none" stroke={v(c)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
export const C = ({ x = 0, y = 0, r, c, o }) => <circle cx={x} cy={y} r={r} fill={v(c)} opacity={o} />;
export const E = ({ x = 0, y = 0, rx, ry, c, o }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={v(c)} opacity={o} />;
export const R = ({ x, y, w, h, c, r, o }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={v(c)} opacity={o} />;
export const range = (n) => Array.from({ length: n }, (_, i) => i);

export const Glow = ({ r = 60, o = 1, still }) => {
  const c = <circle r={r} fill="url(#scene-glow)" opacity={o} />;
  return still ? c : <Move k="pulse" d={5}>{c}</Move>;
};

/* Sky */
export const Cloud = ({ c = "foam", o = 0.9 }) => (
  <g fill={v(c)} opacity={o}><ellipse rx="34" ry="10" /><circle cx="-12" cy="-7" r="11" /><circle cx="6" cy="-11" r="14" /><circle cx="20" cy="-4" r="9" /></g>
);
export const Bird = ({ c = "dark", d = 0.9 }) => (
  <Move k="flap" d={d}><L d="M-9-4Q-4-8 0 0Q4-8 9-4" c={c} w={2} /></Move>
);
export const Birds = ({ c }) => [[0, 0, 1], [20, 9, 0.8], [-17, 12, 0.75]].map(([x, y, s], i) => <At key={i} x={x} y={y} s={s}><Bird c={c} d={0.9 + i / 7} /></At>);

/* Ground */
export const Mountain = ({ c = "rock", shade = "rockd" }) => (
  <><F c={c} d="M-130 0L-62-78-44-70-8-146 10-132 30-142 66-74 84-80 136 0z" /><F c={shade} d="M-8-146L10-132 30-142 66-74 84-80 136 0H32L44-46 14-84z" o={0.75} /></>
);

/* Plants */
export const Palm = ({ w = 0 }) => (
  <><L d="M0 0Q5-28-2-58" c="wood" w={5} />
    <At x={-2} y={-58}><Move k="sway" d={5} w={w}>
      {[["leafd", "M0 0Q-16-16-31 5Q-15-4 0 0M0 0Q14-18 31 3Q14-5 0 0"], ["leaf", "M0 0Q-22-3-25 19Q-13 4 0 0M0 0Q20-4 26 17Q12 4 0 0M0 0Q-7-22-20-20Q-6-14 0 0M0 0Q5-23 20-21Q7-14 0 0"]].map(([c, d]) => <F key={c} c={c} d={d} />)}
      <C x={-3} y={3} r={2.4} c="goldd" /><C x={3} y={4} r={2.4} c="goldd" />
    </Move></At></>
);
export const Tree = ({ fruit, w = 0 }) => (
  <><F c="wood" d="M-7 0Q-3-18-5-36L-16-52-11-54 0-42 12-55 16-52 6-35Q4-18 8 0z" />
    <At y={-34}><Move k="sway" d={6} w={w}>
      <C x={-22} y={-22} r={18} c="leafd" /><C x={22} y={-23} r={19} c="leafd" /><C x={0} y={-40} r={24} c="leaf" /><C x={-13} y={-22} r={15} c="leaf" /><C x={14} y={-20} r={14} c="leaf" />
      {fruit && [[-24, -24], [-9, -42], [9, -27], [25, -27], [5, -51], [-12, -17]].map(([x, y], i) => <C key={i} x={x} y={y} r={3.4} c={fruit} />)}
    </Move></At></>
);
export const Reeds = ({ n = 7 }) => range(n).map((i) => (
  <At key={i} x={i * 7 - n * 3.5}><Move k="sway" d={3.4 + (i % 3) / 2} w={i * 0.6}><L d={`M0 0Q1-16 ${i % 2 ? 3 : -2}-${26 + ((i * 7) % 13)}`} c="leafd" w={2} /><E x={i % 2 ? 3 : -2} y={-28 - ((i * 7) % 13)} rx={2.3} ry={6} c="wood" /></Move></At>
));
export const Wheat = ({ n = 8, s = 1, gap = 9 }) => range(n).map((i) => (
  <At key={i} x={(i - (n - 1) / 2) * gap} s={s}><Move k="sway" d={3.2 + (i % 3) * 0.4} w={i * 0.35}>
    <L d="M0 0Q2-18 0-34" c="goldd" w={1.8} />
    {[0, 1, 2, 3].map((j) => <g key={j}><E x={-3} y={-30 - j * 5} rx={2.3} ry={4} c="gold" /><E x={3} y={-32 - j * 5} rx={2.3} ry={4} c="gold" /></g>)}
  </Move></At>
));
export const Grapes = ({ c = "purple" }) => (
  <Move k="sway" d={4}>{[[-7, 6], [0, 5], [7, 6], [-4, 12], [4, 12], [0, 18]].map(([x, y], i) => <C key={i} x={x} y={y} r={4.3} c={c} />)}<F c="leaf" d="M0 2Q-13 2-12-9Q-2-11 0 2Q3-11 13-8Q12 2 0 2z" /></Move>
);

/* People. They have no faces on purpose. */
export const Person = ({ robe = "blue", cloth = "cloth", staff, arm, up, still, w = 0 }) => {
  const body = (
    <>
      {staff && <L d="M14 0V-46" c="wood" w={2.2} />}
      <F c={robe} d="M-10 0Q-9-24-5-31Q0-35 5-31Q10-22 11 0z" />
      <F c={cloth} d="M-7.5-25C-9-47 9-47 6.5-29Q0-25-7.5-25z" />
      <E x={2.2} y={-36} rx={3.6} ry={4.3} c="skin" />
      <L d="M-7.6-15Q1-12 8.6-15" c={cloth} w={2.2} />
      {(staff || arm) && <L d="M1-27Q6-20 13-23" c={robe} w={5} />}
      {up && <L d="M-4-28L-13-43M5-28L14-43" c={robe} w={4.6} />}
    </>
  );
  return still ? body : <Move k="breathe" d={3.6} w={w}>{body}</Move>;
};
// A line of travellers, feet stepping as they go.
export const Walkers = ({ robes, gap = 24, staff = 0 }) => robes.map((robe, i) => (
  <At key={i} x={-i * gap} s={i % 3 === 2 ? 0.74 : 1}><Move k="walk" d={1.5} w={i * 0.4}><Person still robe={robe} staff={i === staff} cloth={i % 2 ? "clothd" : "cloth"} /></Move></At>
));

/* Animals, all facing right */
export const Sheep = ({ c = "wool", spots, horns, graze = true, w = 0 }) => (
  <><L d="M-8 0V-8M-4 0V-8M5 0V-8M9 0V-8" c="dark" w={2} />
    <g fill={v(c)}><ellipse cy="-13" rx="13" ry="7.5" /><circle cx="-8" cy="-16" r="6" /><circle cx="0" cy="-18" r="6.5" /><circle cx="8" cy="-16" r="5.5" /></g>
    {spots && [[-7, -15], [1, -19], [5, -12], [-2, -11]].map(([x, y], i) => <C key={i} x={x} y={y} r={2} c="woodd" />)}
    <At x={12} y={-17}><Move k={graze ? "graze" : "breathe"} d={5} w={w}><E x={4} y={1} rx={5} ry={3.9} c="dark" />{horns ? <L d="M1-2Q-6-8-7 0Q-5 4-1 2" c="goldd" w={2.6} /> : <E x={-1} y={-1} rx={3} ry={1.6} c="dark" />}</Move></At></>
);
export const Camel = ({ w = 0, rug = "red" }) => (
  <Move k="walk" d={2.2} w={w}>
    <L d="M-20 0L-18-24M-12 0L-14-24M12 0L10-24M19 0L16-24" c="goldd" w={4} />
    <F c="dune" d="M-25-24Q-27-38-14-39Q-4-60 7-39Q20-40 22-29Q20-20 8-20H-18Q-24-20-25-24z" />
    <L d="M19-31Q33-28 32-50" c="dune" w={7} /><E x={37} y={-53} rx={7.5} ry={4} c="dune" /><L d="M-25-28Q-31-24-29-16" c="dune" w={2} />
    <F c={rug} d="M-13-39Q-4-58 7-40L8-27H-14z" /><L d="M-13-32H8" c="gold" w={2} />
  </Move>
);
export const Beast = ({ c = "brick", horns, ears, load, w = 0 }) => (
  <Move k="breathe" d={3} w={w}>
    <L d="M-16 0V-16M-10 0V-16M9 0V-16M15 0V-16" c={c} w={4} /><R x={-21} y={-32} w={40} h={18} r={8} c={c} />
    <L d="M-21-27Q-27-22-25-11" c={c} w={2} /><F c={c} d="M13-31L22-42 31-37 32-30 24-28 18-18z" />
    {horns && <L d="M22-41Q17-47 20-51M26-41Q31-46 29-50" c="cloth" w={2.2} />}{ears && <L d="M21-41L18-51M25-41L26-51" c={c} w={3.4} />}
    {load && <><E x={-9} y={-31} rx={9} ry={10} c="clothd" /><E x={6} y={-31} rx={8} ry={10} c="cloth" /><L d="M-13-40H-5M2-40H10" c="wood" /></>}
  </Move>
);

/* Made things */
export const Tent = ({ c = "cloth", stripe = "red", lit }) => (
  <><L d="M-4-44L5-36M4-44L-5-36" c="woodd" /><F c={c} d="M-48 0Q-20-18 0-40Q20-18 48 0z" />
    <F c={stripe} d="M-37-6Q-15-20-4-36L0-40Q-10-18-22 0H-29z" o={0.75} /><F c={stripe} d="M37-6Q15-20 4-36L0-40Q10-18 22 0H29z" o={0.75} />
    <F c={lit ? "#ffcf7a" : "dark"} d="M-11 0Q-3-14 0-29Q3-14 11 0z" /></>
);
export const Flame = ({ s = 1 }) => (
  <At s={s}><Move k="flicker" d={1.5}><F c="#f0702f" d="M-11 0C-18-15-5-19-5-35C5-27 3-20 8-23C16-12 14-5 10 0z" /></Move><Move k="flicker" d={1.1} w={0.4}><F c="#ffb13d" d="M-7 0C-11-11-1-13 0-25C5-16 11-10 7 0z" /></Move><F c="#fff0b8" d="M-3.5 0C-5-6 0-7 0-13C3-8 6-5 3.5 0z" /></At>
);
export const Fire = ({ s = 1 }) => <><At y={-12 * s}><Glow r={58 * s} /></At><Flame s={s} /><L d={`M${-15 * s} 0L${14 * s}-5M${15 * s} 0L${-14 * s}-5`} c="woodd" w={4 * s} /></>;
export const Smoke = ({ c = "foam", s = 1, n = 5, o = 0.55 }) => range(n).map((i) => <Move key={i} k="rise" d={n * 1.3} w={i * 1.3}><C r={(6 + (i % 3) * 2) * s} c={c} o={o} x={(i % 2) * 5 - 2} /></Move>);
export const Altar = ({ fire = true, smoke = true }) => (
  <>{smoke && <At y={-30}><Smoke /></At>}{fire && <At y={-24}><Flame s={0.75} /></At>}
    {[[-20, -9, 15], [-4, -9, 12], [9, -9, 12], [-17, -17, 11], [-5, -17, 14], [10, -17, 8], [-15, -25, 15], [1, -25, 14]].map(([x, y, w], i) => <R key={i} x={x} y={y} w={w} h={7.4} r={2.5} c={i % 3 ? "stone" : "stoned"} />)}</>
);
export const Well = ({ bucket = true }) => (
  <>{bucket && <><L d="M-17-14V-46H17V-14" c="wood" w={3.5} /><At y={-44}><Move k="haul" d={5}><L d="M0-8V18" c="clothd" w={1.4} /><F c="woodd" d="M-5 17H5L4 26H-4z" /></Move></At></>}
    <F c="stoned" d="M-22-18H22L20 0H-20z" /><E y={-18} rx={22} ry={5.5} c="stone" /><E y={-18} rx={16} ry={3.5} c="waterd" /><L d="M-20-10H20M-9-15V-10M8-15V-10M0-10V-3M-14-10V-2M14-10V-2" c="stone" w={1.3} /></>
);
export const Pyramid = () => <><F c="dune" d="M-50 0L0-64 50 0z" /><F c="goldd" d="M0-64L50 0H16z" o={0.55} /></>;
export const Column = ({ h = 110, c = "stone" }) => <><R x={-9} y={-h} w={18} h={h} c={c} /><L d={`M-3-${h - 14}V-8M3-${h - 14}V-8`} c="stoned" w={1.5} /><F c="gold" d={`M-14-${h}H14L9-${h - 12}H-9z`} /><R x={-13} y={-7} w={26} h={7} c="stoned" /></>;
export const Jar = ({ c = "brick" }) => <><F c={c} d="M-5-26H5L4-21Q14-15 9-4Q7 0 0 0Q-7 0-9-4Q-14-15-4-21z" /><L d="M-10-13Q0-10 10-13" c="cloth" w={1.6} /></>;
export const Lamp = () => <><At y={-9}><Glow r={26} /></At><F c="goldd" d="M-10-8Q0-4 12-10Q8 0 0 0Q-9 0-10-8z" /><At x={11} y={-9}><Flame s={0.32} /></At></>;
export const Wagon = ({ w = 0 }) => (
  <Move k="walk" d={1.8} w={w}><F c="cloth" d="M-32-20Q-33-48 0-48Q33-48 32-20z" /><L d="M-16-45Q-20-32-18-21M0-48V-21M16-45Q20-32 18-21" c="clothd" w={2} /><R x={-36} y={-22} w={72} h={9} r={2} c="wood" /><L d="M36-17H56" c="woodd" w={3} />
    {[-20, 20].map((x) => <At key={x} x={x} y={-10}><Move k="spin" d={5}><circle r="10" fill="none" stroke={v("woodd")} strokeWidth="3" /><L d="M-9 0H9M0-9V9M-6-6L6 6M6-6L-6 6" c="woodd" w={1.6} /></Move></At>)}</Move>
);
