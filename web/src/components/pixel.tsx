/* Pixel art maison de BOB : sprites dessinés en grille, rendus en SVG net (crispEdges). */

type Palette = Record<string, string>;

export function Sprite({ rows, palette, scale = 4, className, title }: { rows: string[]; palette: Palette; scale?: number; className?: string; title?: string }) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  // Fusionne les pixels voisins de même couleur en un seul rectangle (beaucoup moins d'éléments à dessiner).
  const rects: React.ReactElement[] = [];
  rows.forEach((r, y) => {
    let x = 0;
    while (x < r.length) {
      const c = r[x];
      let n = 1;
      while (x + n < r.length && r[x + n] === c) n++;
      if (palette[c]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={n + 0.02} height={1.02} fill={palette[c]} />);
      x += n;
    }
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w * scale} height={h * scale} shapeRendering="crispEdges" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {rects}
    </svg>
  );
}

// BOB : bâtisseur à casque jaune, salopette bleue, clé à molette.
export const BOB_ROWS = [
  "......YYYYY.......",
  "....YYYYYYYYY.....",
  "...YYYyYYYYYYY....",
  "..KKKKKKKKKKKKK...",
  "....SSSSSSSSS.....",
  "....SKSSSSKSS.....",
  "....SSSSSSSSS.....",
  "....SSSRRRSSS.....",
  ".....SSSSSSS......",
  "...BBBWWWWWBBB....",
  "..SBBBBWWWBBBBS...",
  "..SBBBBBBBBBBBSGG.",
  "..SBBbbbbbbbBBSGG.",
  "...BBBBBBBBBBB.G..",
  "...BBBB...BBBB....",
  "...BBBB...BBBB....",
  "..KKKKK...KKKKK...",
];
export const BOB_PALETTE: Palette = { Y: "#f2b632", y: "#ffe08a", K: "#1e2433", S: "#f2c29b", R: "#c2564a", B: "#3b6fd9", b: "#7a4a24", W: "#ffffff", G: "#9aa1ad" };

export function Bob({ scale = 4, className }: { scale?: number; className?: string }) {
  return <Sprite rows={BOB_ROWS} palette={BOB_PALETTE} scale={scale} className={className} title="BOB, le bâtisseur IA" />;
}

// Brique à plots générique (vue de face), couleur au choix.
export function Brick({ color = "#d94a3d", studs = 2, scale = 4, className }: { color?: string; studs?: number; scale?: number; className?: string }) {
  const w = studs * 6 + 2;
  const studRow = Array.from({ length: studs }, () => ".ssss.").join("");
  const rows = [
    "." + studRow.slice(0, w - 2) + ".",
    "." + studRow.replace(/\./g, ".").slice(0, w - 2) + ".",
    "L".repeat(w),
    "L" + "c".repeat(w - 2) + "D",
    "L" + "c".repeat(w - 2) + "D",
    "L" + "c".repeat(w - 2) + "D",
    "L" + "c".repeat(w - 2) + "D",
    "D".repeat(w),
  ];
  return <Sprite rows={rows} palette={{ s: color, L: shade(color, 0.25), c: color, D: shade(color, -0.3) }} scale={scale} className={className} />;
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

// Vraies icônes des outils (favicon officiel de chaque site).
export const LOGO = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

// Le CEO : costume, cravate rouge, tablette.
export const CEO_ROWS = [
  ".....KKKKKK.......",
  "....KKKKKKKK......",
  "....KSSSSSSK......",
  "....SSSSSSSS......",
  "....SKSSSSKS......",
  "....SSSSSSSS......",
  "....SSSRRSSS......",
  ".....SSSSSS.......",
  "...NNNWWRWWNNN....",
  "..SNNNNWRWNNNNS...",
  "..SNNNNWRWNNNNSTT.",
  "..SNNNNNRNNNNNSTT.",
  "...NNNNNNNNNNN.TT.",
  "...NNNN...NNNN....",
  "...NNNN...NNNN....",
  "..KKKKK...KKKKK...",
];
export const CEO_PALETTE: Record<string, string> = { K: "#1e2433", S: "#e8b48f", R: "#d94a3d", N: "#2b3242", W: "#ffffff", T: "#9aa1ad" };

export function Ceo({ scale = 4, className }: { scale?: number; className?: string }) {
  return <Sprite rows={CEO_ROWS} palette={CEO_PALETTE} scale={scale} className={className} title="Le CEO" />;
}
