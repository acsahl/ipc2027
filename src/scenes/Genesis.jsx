import "./scene.css";
import { sceneLight } from "./palette.js";
import {
  Altar, At, Beast, Birds, C, Camel, Cloud, Column, E, F, Fire, Flame, Glow, Grapes, Jar, L, Lamp, Mountain, Move, Palm,
  Part, Person, Pyramid, R, Reeds, Sheep, Smoke, Tent, Tree, Wagon, Walkers, Well, Wheat, range, v,
} from "./props.jsx";

// One picture for the whole book. It starts as dark water, and each day's reading
// adds its piece: top of the picture first, down the river to Egypt at the end.
export const WIDTH = 1000;
export const HEIGHT = 1300;
// at: the part of the picture a day adds, as [x, y, zoom].
export const DAYS = [
  { ref: "Genesis 1–3", title: "Creation and Eden", adds: "Light breaks over the water, land rises, and a garden grows with a river running out of it.", at: [300, 500, 1.7] },
  { ref: "Genesis 4–6", title: "Abel’s offering", adds: "An altar, a flock and a field of grain.", at: [590, 530, 2.4] },
  { ref: "Genesis 7–9", title: "The ark and the rainbow", adds: "The ark rests on Ararat, the dove returns and the bow is set in the cloud.", at: [700, 300, 1.7] },
  { ref: "Genesis 10–12", title: "Babel, and Abram’s call", adds: "The tower goes up, and Abram’s camels set out.", at: [690, 590, 2.1] },
  { ref: "Genesis 13–15", title: "Count the stars", adds: "The sky fills with stars over Abram’s tent.", at: [400, 380, 1.3] },
  { ref: "Genesis 16–18", title: "The oaks of Mamre", adds: "Three visitors come to the tent in the heat of the day.", at: [180, 745, 2.3] },
  { ref: "Genesis 19–21", title: "Sodom and Beersheba", adds: "Smoke rises from the plain. At Beersheba there is a well, a young tamarisk and seven lambs.", at: [850, 740, 1.9] },
  { ref: "Genesis 22–24", title: "Moriah, and Rebekah", adds: "A ram is caught in the thicket, and Rebekah draws water for the camels.", at: [470, 640, 1.5] },
  { ref: "Genesis 25–27", title: "Jacob and Esau", adds: "A pot of red stew, and a hunter home from the field.", at: [170, 885, 2.4] },
  { ref: "Genesis 28–30", title: "Jacob’s ladder", adds: "A ladder set up on the earth, with its top reaching to heaven.", at: [480, 330, 1.5] },
  { ref: "Genesis 31–33", title: "The ford of Jabbok", adds: "Jacob wrestles until daybreak, then his brother runs to meet him.", at: [420, 880, 2.3] },
  { ref: "Genesis 34–36", title: "Bethel and Edom", adds: "An altar at Bethel, Rachel’s pillar, and Esau’s red cliffs.", at: [690, 790, 1.5] },
  { ref: "Genesis 37–39", title: "The coat of many colours", adds: "Joseph dreams of sheaves that bow, and is taken down to Egypt.", at: [190, 1050, 2.1] },
  { ref: "Genesis 40–42", title: "Pharaoh’s dream", adds: "Egypt appears: pyramids, seven cows and seven ears of grain beside the Nile.", at: [790, 980, 1.9] },
  { ref: "Genesis 43–45", title: "“I am Joseph”", adds: "Joseph’s house, a table for his brothers, and a silver cup.", at: [810, 1135, 2.1] },
  { ref: "Genesis 46–48", title: "Down to Goshen", adds: "Jacob’s whole family arrives, with wagons and flocks.", at: [310, 1160, 2] },
  { ref: "Genesis 49–50", title: "The blessing", adds: "Judah’s lion lies down, and Joseph’s vine runs over the wall. The picture is finished.", at: [360, 1200, 1.35] },
];

const STARS = range(150).map((i) => ({ x: (i * 377.7 + (i % 5) * 31) % 1000, y: (i * 61.3 + (i % 11) * 17) % 330, r: 1 + ((i * 7) % 10) / 6 }));
const Stars = ({ from, to }) => STARS.slice(from, to).map((s, i) => (
  i % 2 ? <C key={i} {...s} c="#ffffff" o={0.75} /> : <g key={i} className="mv mv-twinkle" style={{ "--w": `-${i % 9}s` }}><C {...s} c="#ffffff" /></g>
));
const waves = (h) => `M-80 0${"q20-14 40 0t40 0".repeat(15)}${h ? `V${h}H-80z` : ""}`;
const Deep = () => [[0, "#223a66", 13], [70, "#1c3059", 10], [170, "#17284c", 15], [320, "#121f3f", 11], [500, "#0e1833", 14]].map(([dy, c, d], i) => (
  <At key={i} y={440 + dy}><Move k="flow" d={d}><F c={c} d={waves(900)} /><L c="#8fb4de" d={waves(0)} w={2} o={0.35} /></Move></At>
));
const RIVER = "M232 566C262 626 420 612 520 668S440 776 346 838S380 946 520 968S700 1060 660 1150S560 1250 590 1320";

const NoahsArk = () => (
  <><L d="M-34-58V-74M-28-58V-68" c="gold" w={5} /><E x={-31} y={-76} rx={6} ry={3.6} c="gold" /><E x={-25} y={-70} rx={6} ry={3.6} c="gold" />
    <F c="woodd" d="M-46-40H46V-58H-46z" /><F c="brick" d="M-54-56L-40-70H40L54-56z" /><F c="wood" d="M-78-42H78Q72 0 44 2H-44Q-72 0-78-42z" /><L d="M-74-28H74M-64-14H64" c="woodd" w={2} />
    {[-34, -14, 6, 26].map((x) => <R key={x} x={x} y={-53} w={9} h={9} c="#ffd98a" />)}<R x={-9} y={-26} w={18} h={26} c="woodd" /></>
);
const Babel = () => (
  <>{range(6).map((i) => {
    const w = 70 - i * 10;
    const y = -i * 27;
    return <g key={i}><Part on w={0.1}><F c={i % 2 ? "brick" : "dune"} d={`M${-w} ${y}L${-w + 6} ${y - 27}H${w - 6}L${w} ${y}z`} /><F c="rockd" o={0.35} d={`M${w * 0.35} ${y}L${w * 0.35} ${y - 27}H${w - 6}L${w} ${y}z`} /><L d={`M${-w + 1} ${y - 3}L${w - 7} ${y - 22}`} c="clothd" w={3} o={0.8} />
      {range(6 - i).map((j) => <F key={j} c="dark" o={0.6} d={`M${(j - (5 - i) / 2) * 19 - 4} ${y - 4}v-9q4-6 8 0v9z`} />)}</Part></g>;
  })}<L d="M-16-162V-186M4-162V-192M-22-176H12M-16-186L4-176" c="wood" w={2.6} /></>
);
const City = () => (
  <><At x={-20} y={-40}><Smoke s={1.9} n={7} c="dark" o={0.45} /></At><At x={26} y={-34}><Smoke s={1.5} n={6} c="dark" o={0.4} /></At>
    <F c="rockd" d="M-60 0V-26H-44V-40H-26V-22H-10V-48H8V-28H24V-36H42V-18H58V0z" /><At y={-16}><Glow r={70} /></At>
    {[[-50, 0.5], [-34, 0.7], [-6, 0.8], [18, 0.6], [40, 0.6]].map(([x, s]) => <At key={x} x={x} y={-12} s={s}><Flame /></At>)}</>
);
const Ladder = () => (
  <><path d="M-70 0L-34-600H34L70 0z" fill="url(#ladder-beam)" />
    {[-1, 1].map((f) => <L key={f} d={`M${f * 30} 0L${f * 13}-590`} c="#ffe9b0" w={4} />)}
    {range(23).map((i) => <L key={i} d={`M${-29 + i * 0.72} ${-16 - i * 25}H${29 - i * 0.72}`} c="#ffe9b0" w={3.4 - i * 0.07} />)}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} className="mv mv-climb" style={{ "--d": "16s", "--w": `-${i * 4}s`, "--tx": `${i % 2 ? 4 : -4}px`, "--ty": "-540px" }}>
        <C y={-26} r={34} c="url(#scene-glow)" /><F c="#fffdf2" d="M-10 0Q-8-24-4-30H4Q8-24 10 0zM-4-28Q-26-44-24-14Q-14-10-4-20zM4-28Q26-44 24-14Q14-10 4-20z" /><C y={-36} r={5.5} c="#fff4d8" />
      </g>
    ))}</>
);
const Joseph = () => (
  <Move k="breathe" d={4}><clipPath id="coat"><path d="M-22 0Q-20-46-10-60Q0-66 10-60Q20-46 23 0zM4-56Q24-52 34-66L30-76Q18-66 2-62z" /></clipPath>
    <g clipPath="url(#coat)"><R x={-30} y={-80} w={70} h={82} c="red" />{["gold", "blue", "pink", "leaf", "purple", "cloth"].map((c, i) => <L key={c} d={`M${-25 + i * 9} 2Q${-16 + i * 6}-34 ${-9 + i * 4}-78`} c={c} w={5} />)}<L d="M24-58L32-72" c="gold" w={5} /></g>
    <L d="M-17-30Q0-25 18-30" c="gold" w={3.4} /><C x={33} y={-74} r={4} c="skin" /><F c="cloth" d="M-13-54C-16-90 15-90 12-60Q0-52-13-54z" /><E x={4} y={-72} rx={7} ry={8.4} c="skin" /></Move>
);
const Sheaf = () => <><F c="gold" d="M-11 0L-3-16-14-36H14L3-16 11 0z" /><L d="M-6-17H6" c="goldd" w={3.5} /><L d="M-10-36L-13-44M-3-36L-4-47M4-36L5-47M10-36L14-44" c="gold" w={3} /></>;
const House = () => (
  <><R x={-132} y={-104} w={264} h={104} c="clothd" /><R x={-132} y={-104} w={264} h={104} c="red" o={0.25} /><F c="stone" d="M-150-112H150L142-134H-142z" /><R x={-142} y={-126} w={284} h={6} c="blue" /><R x={-142} y={-118} w={284} h={4} c="gold" />
    {[-126, -42, 42, 126].map((x) => <At key={x} x={x}><Column h={112} /></At>)}</>
);
const Table = () => (
  <><F c="wood" d="M-82-22H82V-15H-82z" /><L d="M-70-16V0M70-16V0" c="woodd" w={5} /><At x={-58} y={-22} s={0.9}><Lamp /></At>
    {[-34, -16, 46].map((x) => <E key={x} x={x} y={-25} rx={8} ry={4.5} c="dune" />)}
    <At x={12} y={-22}><F c="foam" d="M-9-24H9Q8-10 2-9V-3L7 0H-7L-2-3V-9Q-8-10-9-24z" /><L d="M-6-20Q-5-13-2-12" c="stoned" w={1.5} /><At x={7} y={-24}><Move k="gleam" d={4}><F c="#ffffff" d="M0-11L2-2 11 0 2 2 0 11-2 2-11 0-2-2z" /></Move></At></At></>
);
const Lion = () => (
  <><At x={-58} y={-12}><Move k="sway" d={3.5}><L d="M0 0Q-28 2-34-22Q-38-36-28-42" c="gold" w={6} /><E x={-27} y={-45} rx={7} ry={9} c="brick" /></Move></At>
    <Move k="breathe" d={4.5}><F c="gold" d="M-62 0C-70-34-42-48-10-46L34-54V0z" /><F c="goldd" o={0.4} d="M-60 0C-62-32-22-36-18 0z" /><R x={14} y={-12} w={66} h={12} r={6} c="gold" /><L d="M70-8V-2M75-8V-2" c="goldd" w={1.6} />
      <g fill={v("brick")}>{range(11).map((i) => <circle key={i} cx={38 + 23 * Math.cos(i * 0.571)} cy={-54 + 25 * Math.sin(i * 0.571)} r="11" />)}<circle cx="38" cy="-54" r="24" /></g>
      <C x={27} y={-75} r={6} c="gold" /><C x={51} y={-75} r={6} c="gold" /><E x={41} y={-54} rx={17} ry={19} c="gold" /><E x={45} y={-44} rx={10} ry={8} c="cloth" /><F c="dark" d="M40-52H51L46-46z" /><L d="M46-46V-42Q42-38 39-41M46-42Q50-38 53-41" c="dark" w={1.5} /><L d="M32-59Q35-56 38-59M48-59Q51-56 54-59" c="dark" w={2} /></Move></>
);
const Wall = () => (
  <><R x={0} y={1252} w={1000} h={60} c="stoned" />{range(2).map((r) => range(18).map((i) => <R key={`${r}${i}`} x={i * 60 - r * 30 + 2} y={1254 + r * 24} w={56} h={21} r={4} c="stone" o={0.55 + ((i * 3 + r) % 4) * 0.13} />))}</>
);
const LEAF = "M0 0Q-15-2-16-17Q-7-18-4-24Q2-19 9-22Q9-14 17-10Q12 1 0 0z";
const Vine = ({ on }) => (
  <><path className="draw" pathLength="1" d="M1000 1210C930 1290 880 1216 800 1250S690 1284 620 1248S480 1284 410 1254S330 1270 300 1262" fill="none" stroke={v("woodd")} strokeWidth="8" strokeLinecap="round" />
    {range(26).map((i) => (
      <At key={i} x={985 - i * 26} y={1246 + [6, -6, 12, -2][i % 4]} s={1.15 + (i % 3) * 0.2} r={(i * 67) % 90 - 45}><Part on={on} k="grow" w={0.5 + i * 0.08}><Move k="sway" d={3.5 + (i % 3)} w={i}><F c={i % 2 ? "leaf" : "leafd"} d={LEAF} /></Move></Part></At>
    ))}
    {range(7).map((i) => <At key={i} x={950 - i * 94} y={1256 + (i % 2) * 8} s={1.25}><Part on={on} k="grow" w={1.2 + i * 0.16}><Grapes /></Part></At>)}</>
);

function Picture({ day }) {
  const on = (n) => day >= n;
  return (
    <>
      <g className="scene-light" opacity={on(1) ? 0.95 - day * 0.022 : 0.5}><Stars from={0} to={46} /></g>
      <Part on={on(5)} w={0.2}><Stars from={46} to={150} />{[[140, 90, 0], [640, 60, 5]].map(([x, y, w]) => <At key={x} x={x} y={y} r={24}><Move k="shoot" d={11} w={w}><L d="M0 0H-70" c="#ffffff" w={2.4} o={0.8} /></Move></At>)}</Part>

      {/* Day 1: light, land, Eden */}
      <Part on={on(1)} k="rise-sun"><At x={480} y={404 - day * 7}><C r={330} c="url(#scene-glow)" o={0.9} /><C r={46} c="#fff3cf" /></At></Part>
      {[[170, 150, 1.5, 15], [820, 110, 1.9, 19], [560, 210, 1.1, 13]].map(([x, y, s, d], i) => <Part key={x} on={on(1)} w={0.8}><At x={x} y={y} s={s}><Move k="drift" d={d} w={i * 4}><Cloud o={0.35} /></Move></At></Part>)}

      {/* Day 3: the bow sits behind the mountains */}
      <Part on={on(3)} w={1}>{["#e0685a", "#eda04f", "#f4d768", "#79b97c", "#5f9fd0", "#8a6bb5"].map((c, i) => <path key={c} className="draw" pathLength="1" d={`M${330 + i * 11} 470A${300 - i * 11} ${330 - i * 11} 0 0 1 ${930 - i * 11} 470`} fill="none" stroke={c} strokeWidth="11.5" opacity="0.62" />)}</Part>

      <Part on={on(1)} k="land" w={0.5}>
        <F c="far" d="M0 420L70 366 128 398 210 340 290 404 372 372 450 420 540 384 610 424 690 380 760 330 830 300 900 346 1000 390V560H0z" />
        <F c="#ffffff" o={0.55} d="M760 330L830 300 880 333 858 330 840 342 818 326 798 340z" />
        <F c="near" d="M0 470C90 430 170 452 260 462S430 480 520 462S720 440 800 460S940 448 1000 462V600H0z" />
      </Part>
      <At x={345} y={534}><Part on={on(1)} k="land" w={0.6}><At s={0.95}><Mountain c="hill" shade="leafd" /></At></Part></At>
      <Part on={on(1)} k="land" w={0.8}>
        <F c="meadow" d="M0 520C120 488 240 520 380 522S640 500 760 516S930 500 1000 512V800H0z" />
        <F c="field" d="M0 655C140 628 300 640 430 664S760 640 1000 630V900H0z" />
        <F c="sand" d="M0 800C160 768 330 790 520 800S800 770 1000 790V1320H0z" />
        <F c="dune" d="M0 985C180 950 340 980 520 990S820 960 1000 972V1320H0z" o={0.75} />
        <F c="sand" d="M0 1110C200 1080 380 1110 560 1116S860 1090 1000 1096V1320H0z" />
      </Part>
      <Part on={on(1)} w={1.3}>
        {[["leaf", 1.35], ["water", 1]].map(([c, k]) => <path key={c} d={RIVER} fill="none" stroke={v(c)} strokeWidth={34 * k} opacity={c === "leaf" ? 0.55 : 1} strokeLinecap="round" />)}
        <path d="M655 1012C698 1046 710 1090 720 1130S742 1250 765 1320H560C570 1270 610 1220 640 1180z" fill={v("water")} />
        <path className="mv mv-current" d={RIVER} fill="none" stroke={v("foam")} strokeWidth="3" strokeDasharray="34 66" opacity="0.7" strokeLinecap="round" />
      </Part>
      <Part on={on(1)} w={1.5}>
        {[[70, 560, 0.85, "pink"], [120, 540, 0.95], [290, 556, 0.8, "gold"], [60, 608, 1.1], [136, 612, 1.05, "gold"], [318, 610, 0.95, "pink"]].map(([x, y, s, fruit], i) => <At key={x} x={x} y={y} s={s}><Part on={on(1)} k="grow" w={1.5 + i * 0.12}><Tree fruit={fruit} w={i} /></Part></At>)}
        <At x={212} y={570}><Part on={on(1)} k="grow" w={2.3}><At y={-70}><Glow r={95} /></At><At s={1.45}><Tree fruit="#ffd75e" /></At></Part></At>
        <At x={276} y={578}><Part on={on(1)} w={2.9}><Glow r={34} /><Move k="spin" d={9}><F c="#ffd070" d="M-3 8L-3-26 0-34 3-26 3 8z" /><L d="M-8 8H8M0 8V15" c="#c87a2a" w={3} /></Move></Part></At>
        <At x={236} y={268} s={1.3}><Move k="drift" d={12}><Birds c="dark" /></Move></At>
      </Part>

      {/* Day 2 */}
      <At x={590} y={545}><Part on={on(2)} k="grow"><Altar /></Part></At>
      <At x={546} y={549} s={0.85}><Part on={on(2)} k="right" w={0.5}><Person robe="clothd" up /></Part></At>
      <At x={648} y={592} s={0.9}><Part on={on(2)} k="left" w={0.7}><Sheep /><At x={34} y={7} s={0.85}><Sheep w={2} /></At></Part></At>
      <At x={664} y={560}><Part on={on(2)} k="grow" w={0.9}><Wheat n={7} s={0.85} /></Part></At>

      {/* Day 3 */}
      <At x={832} y={326} s={0.95}><Part on={on(3)} k="up"><Move k="settle" d={6}><NoahsArk /></Move></Part></At>
      <Part on={on(3)} w={2}><At x={700} y={262} s={1.3}><Move k="bob" d={4}><F c="#ffffff" d="M-16 2Q-4 6 8-1L16-3 9-8Q2-7-2-2L-14-2z" /><Move k="flap" d={0.8}><F c="#ffffff" d="M0-2Q-10-22-20-20Q-14-4-4 1z" /></Move><L d="M16-4Q22-1 24 5M20-1L26-2" c="leafd" w={2} /></Move></At></Part>
      {[[856, 440, "gold"], [824, 448, "gold"], [694, 468, "rockd"], [664, 472, "rockd"]].map(([x, y, c], i) => <At key={x} x={x} y={y} s={0.55} flip><Part on={on(3)} w={1.6 + i * 0.2}><Beast c={c} horns={i > 1} w={i} /></Part></At>)}

      {/* Day 7, the plain */}
      <At x={910} y={600} s={1.05}><Part on={on(7)}><City /></Part></At>

      {/* Day 4 */}
      <At x={764} y={628} s={0.92}><Part on={on(4)} k="grow"><Babel /></Part></At>
      {[[690, 640], [838, 640]].map(([x, y], i) => <At key={x} x={x} y={y} s={0.75} flip={i}><Part on={on(4)} w={0.9}><Walkers robes={["brick", "blue"]} /></Part></At>)}
      <Part on={on(4)} k="right" w={1}>{[[752, 708], [680, 716], [616, 714]].map(([x, y], i) => <At key={x} x={x} y={y} s={i === 2 ? 1 : 0.95}>{i === 2 ? <Walkers robes={["blue", "purple"]} /> : <Camel w={i} rug={i ? "blue" : "red"} />}</At>)}</Part>

      {/* Day 5 */}
      <At x={330} y={700} s={1}><Part on={on(5)} k="grow" w={0.8}><Tent stripe="blue" lit /></Part></At>
      <At x={394} y={704} s={1}><Part on={on(5)} w={1.2}><Person robe="blue" up /></Part></At>

      {/* Day 6 */}
      <At x={96} y={770}><Part on={on(6)} k="grow"><At s={2.1}><Tree /></At></Part></At>
      <At x={166} y={780} s={1.15}><Part on={on(6)} k="grow" w={0.4}><Tent stripe="brick" /></Part></At>
      {[270, 296, 246].map((x, i) => <At key={x} x={x} y={772 + i * 5} s={1.15} flip><Part on={on(6)} k="right" w={0.9 + i * 0.25}><At y={-25}><Glow r={34} /></At><Person robe="cloth" cloth="wool" staff w={i} /></Part></At>)}

      {/* Day 8 */}
      <At x={338} y={400} s={0.62}><Part on={on(8)}><Altar fire={false} smoke={false} /><At x={-46} y={6}><Person robe="blue" up /></At><At x={-72} y={14} s={0.8}><Person robe="clothd" /></At></Part></At>
      <At x={392} y={470} s={1.15}><Part on={on(8)} k="grow" w={0.7}><At y={-16}><Glow r={50} /></At><At x={-10}><Sheep horns graze={false} /></At>{[8, 16, 24, 30].map((x, i) => <At key={x} x={x}><Move k="sway" d={4} w={i}><L d="M0 0Q-6-14 2-24M0-8Q8-14 8-20" c="leafd" w={3} /></Move></At>)}</Part></At>
      <At x={604} y={842} s={1.2}><Part on={on(8)} k="grow" w={1}><Well /></Part></At>
      <At x={656} y={850} s={1.25} flip><Part on={on(8)} w={1.3}><Person robe="red" arm /><At x={17} y={-4} s={0.6}><Jar /></At></Part></At>
      <Part on={on(8)} k="right" w={1.5}><At x={528} y={852} s={1.1}><Camel /></At><At x={464} y={838} s={1}><Camel w={1} rug="purple" /></At></Part>

      {/* Day 12, Edom */}
      <Part on={on(12)} k="left"><F c="edomd" d="M1010 772L968 756 950 790 925 782 908 826 882 834 868 900H1010z" /><F c="edom" d="M1010 800L978 792 962 826 940 820 922 862 900 870 888 912H1010z" /><L d="M968 842H1000M942 866H1000M916 890H1000" c="edomd" w={3} o={0.7} /></Part>

      {/* Day 7, Beersheba */}
      <At x={810} y={762} s={1.05}><Part on={on(7)} k="grow" w={0.8}><Well /></Part></At>
      <At x={868} y={764} s={0.9}><Part on={on(7)} k="grow" w={1.3}><Tree w={2} /></Part></At>
      {range(7).map((i) => <At key={i} x={740 + i * 29 + (i % 2) * 6} y={790 + (i % 3) * 8} s={0.72}><Part on={on(7)} k="up" w={1.3 + i * 0.12}><Sheep w={i} /></Part></At>)}

      {/* Day 9 */}
      <At x={110} y={916} s={1.2}><Part on={on(9)} k="grow"><Fire s={0.9} /><L d="M-34 0L-26-62M34 0L26-62M-30-58H30M0-58V-46" c="woodd" w={4} /><F c="dark" d="M-22-46H22Q26-14 0-12Q-26-14-22-46z" /><E y={-46} rx={22} ry={5} c="red" /><At y={-50}><Smoke s={0.9} /></At></Part></At>
      <At x={58} y={922} s={1.35}><Part on={on(9)} w={0.6}><Person robe="leaf" arm /></Part></At>
      <At x={202} y={924} s={1.4} flip><Part on={on(9)} k="left" w={0.9}><Person robe="brick" cloth="brick" arm /><L d="M17-48Q32-26 17-2M17-48V-2" c="woodd" w={2.4} /></Part></At>

      {/* Day 10: foot at Bethel */}
      <At x={480} y={614}><Part on={on(10)} k="reach"><Ladder /></Part></At>
      <At x={424} y={618} s={0.9}><Part on={on(10)} w={0.5}><E x={-24} y={-5} rx={11} ry={6} c="stone" /><F c="blue" d="M-16-2Q-8-16 10-12Q32-10 42 0H-16z" /><E x={-20} y={-12} rx={6} ry={5} c="skin" /></Part></At>

      {/* Day 12, Bethel and Rachel's pillar */}
      <At x={552} y={640} s={0.95}><Part on={on(12)} k="grow" w={0.6}><Altar /></Part></At>
      <At x={604} y={650}><Part on={on(12)} k="grow" w={1}><F c="stone" d="M-9 0L-7-44Q0-52 7-44L9 0z" /><F c="stoned" d="M2 0L2-48Q6-47 7-44L9 0z" /></Part></At>

      {/* Day 11 */}
      <At x={352} y={884} s={1.35}><Part on={on(11)}><Move k="grapple" d={3.4}><At x={-10} r={12}><Person still robe="blue" arm /></At><At x={14} r={-12} flip><Person still robe="wool" cloth="wool" arm /></At></Move><L d="M-34 2H-12M10 4H36" c="foam" w={3} /></Part></At>
      <At x={476} y={922} s={1.35}><Part on={on(11)} w={0.9}><At x={-9} r={6}><Person robe="blue" arm /></At><At x={12} flip r={6}><Person robe="brick" cloth="brick" arm /></At></Part></At>
      <At x={270} y={866} s={1.1}><Part on={on(11)} k="grow" w={0.5}>{[[-14, 0, 9], [2, 0, 10], [16, 0, 8], [-7, -11, 8], [8, -12, 8], [1, -22, 7]].map(([x, y, r]) => <E key={x} x={x} y={y - 5} rx={r} ry={r * 0.72} c={r > 8 ? "stone" : "stoned"} />)}</Part></At>

      {/* Day 14: Egypt */}
      <Part on={on(14)} k="up"><At x={898} y={1016} s={1.75}><Pyramid /></At><At x={800} y={1020} s={1.15}><Pyramid /></At></Part>
      {[[738, 1030, 1.5], [972, 1040, 1.7]].map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><Part on={on(14)} k="grow" w={0.6}><Palm w={i * 2} /></Part></At>)}
      {range(7).map((i) => <At key={i} x={752 + i * 33} y={1052 + (i % 2) * 11} s={0.82} flip><Part on={on(14)} k="left" w={0.9 + i * 0.12}><Beast c={i % 3 ? "brick" : "cloth"} horns w={i} /></Part></At>)}
      <At x={566} y={1096}><Part on={on(14)} k="grow" w={1.6}><Wheat n={7} s={1.6} gap={13} /></Part></At>

      {/* Day 13 */}
      <At x={128} y={1076}><Part on={on(13)}><At y={-40}><Glow r={92} /></At><At s={1.3}><Joseph /></At></Part></At>
      {[46, 78, 190, 222, 254].map((x, i) => <At key={x} x={x} y={1082 + (i % 2) * 7} s={0.95} flip={i > 1}><Part on={on(13)} k="grow" w={0.6 + i * 0.12}><Move k="bow" d={6} w={i * 0.2}><Sheaf /></Move></Part></At>)}
      <Part on={on(13)} k="right" w={1.4}><At x={452} y={1034} s={1.2}><Camel rug="purple" /></At><At x={368} y={1030} s={1.2}><Camel w={1} rug="gold" /></At><At x={304} y={1030} s={1.2}><Walkers robes={["brick"]} /></At></Part>

      {/* Day 15 */}
      <At x={868} y={1212} s={0.88}><Part on={on(15)} k="up"><House /></Part></At>
      <Part on={on(15)} w={0.7}>{[802, 831, 905, 934].map((x, i) => <At key={x} x={x} y={1204} s={1.35} flip={i > 1}><Person robe={["leaf", "red", "blue", "brick"][i]} w={i} /></At>)}<At x={868} y={1204} s={1.6}><Person robe="gold" cloth="blue" up /></At></Part>
      <At x={868} y={1224}><Part on={on(15)} k="up" w={1}><At s={1.1}><Table /></At></Part></At>

      {/* Day 16 */}
      <Part on={on(16)} k="right"><At x={352} y={1172} s={1.45}><Wagon /></At><At x={478} y={1170} s={1.3}><Beast ears c="stoned" load /></At><At x={116} y={1164} s={1.3}><Walkers robes={["blue", "red", "leaf"]} /></At></Part>
      <Part on={on(16)} k="right" w={0.8}><At x={546} y={1184} s={1.45}><Walkers robes={["purple"]} /></At>{range(6).map((i) => <At key={i} x={310 + i * 42} y={1208 + (i % 2) * 16} s={1.05}><Sheep w={i} spots={i % 2 === 1} /></At>)}</Part>
      <At x={598} y={1196} s={1.3}><Part on={on(16)} k="grow" w={1.2}><Reeds n={6} /></Part></At>

      {/* Day 17 */}
      <Part on={on(17)} k="up"><Wall /></Part>
      <At x={132} y={1258} s={1.28}><Part on={on(17)} w={0.5}><Lion /></Part></At>
      <Part on={on(17)} w={0.6}><Vine on={on(17)} /></Part>
    </>
  );
}

// day: how many of the book's days to show, 0 to 17. focus: a day to look at closely.
export default function Genesis({ day, focus, paused }) {
  const t = day / DAYS.length;
  const { vars, sky } = sceneLight(t);
  const [fx, fy, z] = focus ? DAYS[focus - 1].at : [WIDTH / 2, HEIGHT / 2, 1];
  const clamp = (c, size) => Math.min(size - size / 2 / z, Math.max(size / 2 / z, c));
  const camera = `translate(${WIDTH / 2}px, ${HEIGHT / 2}px) scale(${z}) translate(${-clamp(fx, WIDTH)}px, ${-clamp(fy, HEIGHT)}px)`;
  const label = day ? `Genesis, day ${day} of ${DAYS.length}: ${DAYS[day - 1].title}` : "Genesis, before the first day: dark water under faint stars";
  return (
    <svg className={`scene${paused ? " scene-paused" : ""}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={vars} role="img" aria-label={label}>
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">{sky.map((c, i) => <stop key={i} offset={[0, 0.14, 0.27, 0.36][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id="scene-void" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070b1c" /><stop offset="0.36" stopColor="#1a2a55" /></linearGradient>
        <linearGradient id="ladder-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d8" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0.08" /></linearGradient>
        <radialGradient id="scene-glow"><stop offset="0" stopColor="#fff3cf" stopOpacity="0.85" /><stop offset="0.4" stopColor="#ffd894" stopOpacity="0.32" /><stop offset="1" stopColor="#ffd894" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="scene-camera" style={{ transform: camera }}>
        <rect width={WIDTH} height={HEIGHT} fill="url(#scene-sky)" />
        <g className="scene-light" opacity={day ? 0 : 1}><rect width={WIDTH} height={HEIGHT} fill="url(#scene-void)" /></g>
        <g className="scene-light scene-deep" opacity={day ? 0 : 1}><Deep /><At x={480} y={440}><Move k="hover" d={9}><E rx={210} ry={26} c="url(#scene-glow)" /></Move></At></g>
        <Picture day={day} />
      </g>
    </svg>
  );
}
