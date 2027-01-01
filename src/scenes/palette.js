// Every colour is mixed towards the night sky, so the whole picture brightens as
// the book is read.
const COLORS = {
  far: "#a3bccb", near: "#7a9fa6", hill: "#9db58a", field: "#b9bd78", meadow: "#8fae72",
  sand: "#f0d8a6", dune: "#deb681", rock: "#b08f76", rockd: "#8a6a5b", stone: "#dcd1bf", stoned: "#b3a592", edom: "#c9765a", edomd: "#a5563f",
  leaf: "#6a9a61", leafd: "#47774f", wood: "#99683f", woodd: "#6b452e",
  water: "#58a8c4", waterd: "#35809f", foam: "#e6f4f4",
  cloth: "#f8ecd4", clothd: "#dfc9a3", wool: "#fdf8ec", skin: "#b07a54", dark: "#40333f",
  red: "#cb5743", blue: "#4a6cb0", purple: "#84559a", gold: "#eab54a", goldd: "#bd8529", brick: "#c27a55", pink: "#e59a8c",
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `rgb(${x.map((n, i) => Math.round(n + (y[i] - n) * t)).join(" ")})`;
};
const NIGHT = "#3a2f6b";
const DAWN = ["#0f1638", "#353768", "#b5707a", "#f3b487"];
const DAY = ["#2b4a8c", "#7fa6cf", "#f3cfa4", "#fdeab8"];

// t runs from 0 (nothing read) to 1 (book finished).
export const sceneLight = (t) => ({
  vars: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [`--s-${k}`, mix(c, NIGHT, 0.27 * (1 - t))])),
  sky: DAWN.map((c, i) => mix(c, DAY[i], t)),
});
