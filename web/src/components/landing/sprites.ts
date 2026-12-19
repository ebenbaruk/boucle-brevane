/* Pixel scenery for the BOB landing, generated as a grid (one letter = one pixel). */

type Grid = string[][];

const make = (w: number, h: number): Grid => Array.from({ length: h }, () => Array<string>(w).fill("."));
const fill = (g: Grid, x: number, y: number, w: number, h: number, c: string) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < g[j].length) g[j][i] = c;
};
const rows = (g: Grid) => g.map((r) => r.join(""));
const rng = (seed: number) => () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};

export const CLOUD_ROWS = [
  "......WWWW..........",
  "....WWWWWWWW..WWW...",
  "..WWWWWWWWWWWWWWWW..",
  ".WWWWWWWWWWWWWWWWWW.",
  "WWWWWWWWWWWWWWWWWWWW",
  "wwwwwwwwwwwwwwwwwwww",
];
export const CLOUD_PALETTE = { W: "#ffffff", w: "#dbe7f1" };

export const SUN_ROWS = [
  "....YYYY....",
  "..YYYYYYYY..",
  ".YYyyYYYYYY.",
  ".YyyYYYYYYY.",
  "YYyYYYYYYYYY",
  "YYYYYYYYYYYY",
  "YYYYYYYYYYYY",
  "YYYYYYYYYYoY",
  ".YYYYYYYYoY.",
  ".YYYYYYYooY.",
  "..YYYYYYYY..",
  "....YYYY....",
];
export const SUN_PALETTE = { Y: "#f2b632", y: "#ffe08a", o: "#e09a1f" };

// City and factories in the distance, with chimneys.
export const CITY_ROWS = (() => {
  const W = 360, H = 50;
  const g = make(W, H);
  const r = rng(11);
  let x = 0;
  while (x < W) {
    const w = 8 + Math.floor(r() * 14);
    const h = 10 + Math.floor(r() * 24);
    fill(g, x, H - h, w, h, "a");
    fill(g, x, H - h, w, 1, "A");
    for (let j = H - h + 3; j < H - 2; j += 4) for (let i = x + 2; i < x + w - 2; i += 3) if (r() > 0.45) fill(g, i, j, 1, 2, "w");
    x += w + (r() > 0.6 ? 2 : 0);
  }
  for (const fx of [30, 150, 270]) {
    fill(g, fx, H - 14, 44, 14, "b");
    for (let k = 0; k < 4; k++) for (let t = 0; t < 6; t++) fill(g, fx + k * 11, H - 20 + t, t * 2 + 1, 1, "b");
    for (let k = 0; k < 4; k++) fill(g, fx + 3 + k * 11, H - 9, 5, 3, "w");
    fill(g, fx + 34, H - 38, 5, 24, "b");
    fill(g, fx + 34, H - 38, 5, 2, "r");
    fill(g, fx + 34, H - 32, 5, 1, "r");
  }
  return rows(g);
})();
export const CITY_PALETTE = { a: "#adc0d9", A: "#c3d3e6", w: "#e6eef6", b: "#7e93b6", r: "#d94a3d" };

// Yellow lattice crane. The hook sits at x = 7.5 / 64 of the width, y = 15 / 92 of the height.
export const CRANE_W = 64, CRANE_H = 92;
export const CRANE_ROWS = (() => {
  const g = make(CRANE_W, CRANE_H);
  // mast
  for (let y = 10; y < CRANE_H - 4; y++) {
    g[y][44] = "Y";
    g[y][49] = "Y";
    const d = y % 5;
    if (d < 4) g[y][45 + d] = "y";
    if (y % 5 === 4) fill(g, 44, y, 6, 1, "Y");
  }
  // jib
  fill(g, 0, 10, CRANE_W, 1, "Y");
  fill(g, 0, 13, CRANE_W, 1, "Y");
  for (let x = 0; x < CRANE_W; x++) {
    if (x % 4 === 0) fill(g, x, 11, 1, 2, "Y");
    if (x % 4 === 1) g[11][x] = "y";
    if (x % 4 === 2) g[12][x] = "y";
  }
  // tip and stays
  for (let t = 0; t < 8; t++) fill(g, 46 - Math.floor(t / 2), 2 + t, 2 + Math.floor(t / 2) * 2, 1, "Y");
  for (let x = 4; x < 46; x++) g[2 + Math.round(((46 - x) / 42) * 8)][x] = "K";
  for (let x = 48; x < 62; x++) g[2 + Math.round(((x - 48) / 14) * 8)][x] = "K";
  // counterweight
  fill(g, 55, 14, 8, 6, "C");
  fill(g, 55, 14, 8, 1, "c");
  // cab
  fill(g, 40, 14, 8, 7, "B");
  fill(g, 41, 15, 5, 3, "W");
  // trolley
  fill(g, 5, 14, 6, 2, "K");
  // base
  fill(g, 38, CRANE_H - 4, 18, 4, "C");
  fill(g, 38, CRANE_H - 4, 18, 1, "c");
  return rows(g);
})();
export const CRANE_PALETTE = { Y: "#f2b632", y: "#d99a1a", K: "#1e2433", C: "#8a8f99", c: "#b3b8c2", B: "#3b6fd9", W: "#cfe6ff" };

export const BRICK_COLORS = ["#d94a3d", "#f2b632", "#3b6fd9", "#5b8a1e"] as const;
