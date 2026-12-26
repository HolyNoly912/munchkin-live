// איורים של הצמח השלם ושל הפרח, מצוירים מאותם עלים.
import { shapeOf, nextId, blade } from "./leaves.js";

const F = (n) => n.toFixed(1), R = Math.PI / 180;
const seeded = (s) => { let a = [...s].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7); return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); };
const dot = (x, y, r, fill, extra = "") => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="${fill}" ${extra}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

// ---------- פרחים ופירות ----------
const petals = (x, y, r, n, fill, center, rot = 0) => Array.from({ length: n }, (_, i) => `<ellipse cx="${F(x)}" cy="${F(y - r * 0.6)}" rx="${F(r * 0.4)}" ry="${F(r * 0.6)}" fill="${fill}" stroke="#2b46331f" stroke-width="${F(Math.max(0.4, r / 40))}" transform="rotate(${F(rot + (i * 360) / n)} ${F(x)} ${F(y)})"/>`).join("") + dot(x, y, r * 0.26, center);
function spike(x, y, len, w, colors, rot = 0) { // שיבולת
  let o = "";
  const rows = Math.max(5, Math.round(len / (w * 0.55)));
  for (let i = 0; i < rows; i++) { const t = i / rows, k = w * (1 - t * 0.65), yy = y - len * t; for (const m of [-1, 1, 0]) o += `<ellipse cx="${F(x + m * k * 0.45)}" cy="${F(yy - (m ? 0 : k * 0.18))}" rx="${F(k * 0.3)}" ry="${F(k * 0.45)}" fill="${colors[(i + m + 3) % colors.length]}" transform="rotate(${m * 32} ${F(x + m * k * 0.45)} ${F(yy)})"/>`; }
  return `<g transform="rotate(${F(rot)} ${F(x)} ${F(y)})">${o}</g>`;
}
const orangeFruit = (x, y, r, c = ["#ffb13b", "#ec7a12"]) => dot(x, y, r, c[1]) + dot(x - r * 0.14, y - r * 0.14, r * 0.8, c[0]) + dot(x - r * 0.36, y - r * 0.4, r * 0.2, "#fff6") + `<path d="M${F(x)} ${F(y - r)}q${F(r * 0.5)} ${F(-r * 0.7)} ${F(r)} ${F(-r * 0.3)}q${F(-r * 0.4)} ${F(r * 0.5)} ${F(-r)} ${F(r * 0.3)}Z" fill="#2f7d3f"/>`;
function strawberry(x, y, r) {
  let o = `<path d="M${F(x - r)} ${F(y - r * 0.5)}Q${F(x)} ${F(y - r * 1.3)} ${F(x + r)} ${F(y - r * 0.5)}Q${F(x + r)} ${F(y + r * 0.6)} ${F(x)} ${F(y + r * 1.25)}Q${F(x - r)} ${F(y + r * 0.6)} ${F(x - r)} ${F(y - r * 0.5)}Z" fill="#dc3230"/>`;
  for (const [a, b] of [[-0.5, -0.3], [0, -0.4], [0.5, -0.3], [-0.3, 0.1], [0.3, 0.1], [0, 0.5]]) o += dot(x + a * r, y + b * r, r * 0.07, "#ffe08a");
  for (const a of [-60, -25, 25, 60]) o += `<ellipse cx="${F(x)}" cy="${F(y - r * 1.12)}" rx="${F(r * 0.16)}" ry="${F(r * 0.5)}" fill="#3f8f45" transform="rotate(${a * 1.6} ${F(x)} ${F(y - r * 0.8)})"/>`;
  return o;
}
function raspberry(x, y, r) {
  let o = "";
  for (let j = 0; j < 5; j++) { const c = [3, 4, 4, 3, 2][j]; for (let i = 0; i < c; i++) { const px = x + (i - (c - 1) / 2) * r * 0.52, py = y - r * 0.8 + j * r * 0.44; o += dot(px, py, r * 0.31, "#b81e45") + dot(px - r * 0.06, py - r * 0.07, r * 0.21, "#e2476a"); } }
  for (const a of [-70, -35, 0, 35, 70]) o += `<ellipse cx="${F(x)}" cy="${F(y - r * 1.4)}" rx="${F(r * 0.13)}" ry="${F(r * 0.4)}" fill="#5d9e52" transform="rotate(${a} ${F(x)} ${F(y - r * 1.02)})"/>`;
  return o;
}
function rose(x, y, r, c) {
  let o = "";
  for (const [k, n, col] of [[1, 6, c[0]], [0.68, 5, c[1]], [0.38, 3, c[0]]]) for (let i = 0; i < n; i++) { const a = (i * 360) / n + k * 90; o += dot(x + Math.cos(a * R) * r * k * 0.5, y + Math.sin(a * R) * r * k * 0.5, r * k * 0.5, col, 'stroke="#0001"'); }
  return o + dot(x, y, r * 0.13, c[1]);
}
const spathe = (x, y, s, c = "#fffdf2") => `<g transform="translate(${F(x)} ${F(y)}) scale(${s})"><path d="M0 0C-34 -18 -30 -66 4 -92C34 -62 32 -18 0 0Z" fill="${c}" stroke="#2b463326"/><path d="M0 -8V-54" stroke="#e8cf6a" stroke-width="10" stroke-linecap="round"/></g>`;

// איך נראית הפריחה של כל מין בציור הקטן
const LILAC = ["#d9c2f0", "#b995de", "#efe2fb"], WHITE = ["#fffef6", "#eef3dc"], PURPLE = ["#8560c9", "#6a45b0", "#ab8be2"], PINK = ["#f0a6d0", "#dd7fb8"];
const BLOOM = {
  mint: (x, y, s, r) => spike(x, y, 26 * s, 9 * s, LILAC, r), melissa: (x, y, s, r) => spike(x, y, 14 * s, 8 * s, WHITE, r), basil: (x, y, s, r) => spike(x, y, 28 * s, 9 * s, WHITE, r),
  sage: (x, y, s, r) => spike(x, y, 34 * s, 11 * s, ["#7c74d6", "#5d53bd", "#a39df0"], r), lavender: (x, y, s, r) => spike(x, y, 34 * s, 11 * s, PURPLE, r), rosemary: (x, y, s, r) => spike(x, y, 14 * s, 8 * s, ["#8fa3e6", "#6d84d4"], r),
  thyme: (x, y, s, r) => spike(x, y, 11 * s, 9 * s, PINK, r), oregano: (x, y, s, r) => spike(x, y, 13 * s, 11 * s, PINK, r), verbena: (x, y, s, r) => spike(x, y, 34 * s, 7 * s, ["#fffdfb", "#d9c6ee"], r),
  wormwood: (x, y, s) => [[0, 0], [-6, 5], [6, 4], [-3, -8], [5, -7]].map(([a, b]) => dot(x + a * s, y + b * s, 3.6 * s, "#f0c330")).join(""),
  strawberry: (x, y, s) => petals(x, y, 10 * s, 5, "#fffef8", "#f0c330"), raspberry: (x, y, s) => petals(x, y, 7 * s, 5, "#fffef8", "#cfd889"),
  orange: (x, y, s, r) => petals(x, y, 9 * s, 5, "#fffef8", "#f0c330", r), lemon: (x, y, s, r) => petals(x, y, 9 * s, 5, "#fffef8", "#f0c330", r), jasmine: (x, y, s, r) => petals(x, y, 9 * s, 5, "#fffef8", "#e8e2a0", r),
  rose: (x, y, s) => rose(x, y, 13 * s, ["#e8607d", "#c93c5e"]), pelargonium: (x, y, s) => [[-8, 2], [8, 2], [0, -8], [0, 6]].map(([a, b]) => petals(x + a * s, y + b * s, 8 * s, 5, "#e8455a", "#ffd0c8")).join(""),
  bougainvillea: (x, y, s, r) => petals(x, y, 12 * s, 3, "#d9358f", "#fff3c9", r), oleander: (x, y, s, r) => petals(x, y, 11 * s, 5, "#f08fb4", "#fbe3a8", r), cyclamen: (x, y, s, r) => petals(x, y, 11 * s, 5, "#e87fb0", "#a83d77", r),
  tomato: (x, y, s) => petals(x, y, 8 * s, 5, "#f5d13c", "#e0a51f"), peacelily: (x, y, s) => spathe(x, y, 0.42 * s), monstera: (x, y, s) => spathe(x, y, 0.45 * s, "#f6f0d3"),
  orchid: (x, y, s, r) => petals(x, y, 13 * s, 5, "#f3d6ee", "#c94f9d", r), kalanchoe: (x, y, s) => [[-6, 2], [6, 2], [0, -6]].map(([a, b]) => petals(x + a * s, y + b * s, 6 * s, 4, "#f2663f", "#ffd77a")).join(""),
};
BLOOM["orange-young"] = BLOOM.orange;
const FRUIT = { orange: orangeFruit, "orange-young": orangeFruit, lemon: (x, y, r) => orangeFruit(x, y, r, ["#ffe45c", "#e8bd1c"]), strawberry, raspberry, tomato: (x, y, r) => orangeFruit(x, y, r, ["#f0614a", "#cf3527"]) };

// ---------- הצמח השלם ----------
// צורה, מספר גבעולים, גובה, גודל עלה, זוגות עלים, פתיחה לצדדים
const FORM = {
  mint: ["bush", 7, 132, 0.25, 5, 34], basil: ["bush", 7, 112, 0.33, 4, 42], melissa: ["bush", 7, 104, 0.27, 4, 44], sage: ["bush", 7, 100, 0.31, 4, 48], oregano: ["bush", 9, 92, 0.2, 4, 50],
  verbena: ["bush", 7, 164, 0.3, 6, 34], rose: ["bush", 6, 136, 0.28, 4, 38], pelargonium: ["bush", 7, 104, 0.27, 3, 46], jasmine: ["bush", 7, 140, 0.24, 5, 46], bougainvillea: ["bush", 9, 140, 0.22, 6, 52], oleander: ["bush", 7, 158, 0.3, 6, 32],
  tomato: ["bush", 4, 156, 0.4, 4, 24], raspberry: ["bush", 5, 160, 0.33, 4, 32], ficus: ["bush", 8, 150, 0.24, 6, 38], jade: ["bush", 6, 96, 0.24, 3, 44], kalanchoe: ["bush", 6, 84, 0.27, 3, 44],
  lavender: ["mound", 15, 74, 0.44, 0, 62], rosemary: ["mound", 15, 104, 0.72, 0, 46], thyme: ["mound", 19, 58, 0.38, 0, 74], wormwood: ["mound", 14, 112, 0.6, 0, 60],
  monstera: ["rosette", 9, 98, 0.43, 0, 70], pothos: ["rosette", 11, 90, 0.32, 0, 92], philodendron: ["rosette", 10, 96, 0.38, 0, 80], peacelily: ["rosette", 11, 74, 0.5, 0, 62], calathea: ["rosette", 9, 78, 0.45, 0, 62], cyclamen: ["rosette", 10, 58, 0.3, 0, 78],
  orchid: ["rosette", 5, 10, 0.5, 0, 74], strawberry: ["rosette", 11, 74, 0.38, 0, 78], fern: ["rosette", 13, 6, 0.72, 0, 78], zz: ["rosette", 9, 6, 0.86, 0, 48],
  lemongrass: ["grass", 38, 196, 4.6, 0, 50], dracaena: ["grass", 22, 150, 6, 0, 66], spider: ["grass", 28, 124, 4.6, 0, 80], snake: ["grass", 9, 150, 11, 0, 16], aloe: ["grass", 13, 108, 11, 0, 58], parsley: ["rosette", 13, 52, 0.4, 0, 60], echeveria: ["grass", 17, 58, 13, 0, 84],
  orange: ["tree", 0, 78], "orange-young": ["tree", 0, 44], lemon: ["tree", 0, 60],
};
const POTTED = new Set("basil pothos philodendron peacelily ficus dracaena snake zz spider orchid calathea fern aloe jade echeveria kalanchoe monstera cyclamen strawberry melissa parsley oregano thyme pelargonium".split(" "));
const WITHOUT_FLOWER = new Set(["monstera"]);

const curve = (x0, y0, a, h) => { const x2 = x0 + Math.sin(a * R) * h, y2 = y0 - Math.cos(a * R * 0.86) * h, cx = x0 + Math.sin(a * R) * h * 0.25, cy = y0 - h * 0.62; return { d: `M${F(x0)} ${F(y0)}Q${F(cx)} ${F(cy)} ${F(x2)} ${F(y2)}`, at: (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y2], dir: (t) => Math.atan2((1 - t) * (cx - x0) + t * (x2 - cx), -((1 - t) * (cy - y0) + t * (y2 - cy))) / R }; };

export function scene(species) {
  const [form, n, h, s, pairs, open] = FORM[species] || ["bush", 7, 116, 0.28, 4, 42];
  const { d, v, stem, tone } = shapeOf(species), id = nextId(), rnd = seeded(species || "plant"), pot = POTTED.has(species) || !FORM[species], base = pot ? 214 : 240;
  const bloom = !WITHOUT_FLOWER.has(species) && BLOOM[species], fruit = FRUIT[species], jig = (k) => (rnd() - 0.5) * k;
  const leafAt = (x, y, r, k, shade = "") => `<use href="#${id}l" class="${shade}" transform="translate(${F(x)} ${F(y)}) rotate(${F(r)}) scale(${k.toFixed(3)}) translate(-100 -190)"/>`;
  const order = Array.from({ length: n }, (_, i) => (n < 2 ? 0 : (i / (n - 1)) * 2 - 1)).sort((a, b) => Math.abs(b) - Math.abs(a));
  let back = "", front = "";
  if (form === "bush") order.forEach((o, i) => {
    const c = curve(200 + o * 16, base, o * open + jig(6), h * (1 - Math.abs(o) * 0.18) * (0.92 + rnd() * 0.16)), sh = i < n / 3 ? "back" : "";
    front += `<path class="stalk" d="${c.d}"/>`;
    for (let j = 0; j < pairs; j++) { const t = 0.24 + (0.7 * j) / pairs, [x, y] = c.at(t), a = c.dir(t); for (const m of [-1, 1]) front += leafAt(x, y, a + m * (62 - t * 18) + jig(12), s * (1.05 - t * 0.35), sh); }
    const [x, y] = c.at(1), a = c.dir(1);
    front += leafAt(x, y, a, s * 0.62, sh) + (bloom ? bloom(x, y - 2, 1, a * 0.7) : "");
    if (fruit) for (const t of [0.5, 0.78]) { const [fx, fy] = c.at(t); front += fruit(fx + jig(26), fy + 12, 8.5); }
  });
  if (form === "mound") order.forEach((o, i) => {
    const a = o * open + jig(5);
    back += leafAt(200 + o * 20, base + 2, a, s * (1 - Math.abs(o) * 0.12) * (0.92 + rnd() * 0.14), i % 3 ? "" : "back");
    if (bloom) { const c = curve(200 + o * 16, base, a * 0.86, species === "lavender" ? h * (1.35 + rnd() * 0.45) : h * (0.5 + rnd() * 0.42)), [x, y] = c.at(1); front += (species === "lavender" ? `<path class="stalk thin" d="${c.d}"/>` : "") + bloom(x, y, 1, a * 0.6); }
  });
  if (form === "rosette") {
    order.forEach((o, i) => { const c = curve(200 + o * 10, base, o * open + jig(8), h * (1.12 - Math.abs(o) * 0.3 + jig(0.24))), [x, y] = c.at(1); front += `<path class="stalk" d="${c.d}"/>` + leafAt(x, y, h < 20 ? o * open : c.dir(1) * 1.06, s * (0.88 + rnd() * 0.22), i % 3 === 0 ? "back" : ""); });
    if (bloom) for (const o of species === "orchid" ? [0.3, 0.42, 0.54, 0.66] : [-0.55, 0.1, 0.62]) { const c = curve(200, base, o * open * 0.9, species === "orchid" ? 150 - o * 40 : h * 1.35 + 12), [x, y] = c.at(1); front += `<path class="stalk thin" d="${c.d}"/>` + bloom(x, y, species === "orchid" ? 1.1 : 1.15, o * 20); }
    if (fruit) for (const [x, y] of [[136, 12], [262, 16], [226, 22]]) front += `<path class="stalk thin" d="M200 ${base}Q${(200 + x) / 2} ${base - 34} ${x} ${base + y - 12}"/>` + fruit(x, base + y - 2, 11);
  }
  if (form === "grass") order.forEach((o, i) => { const [p, q] = blade({ x: 200 + o * 16, y: base + 2, len: h * (1 - Math.abs(o) * 0.12) * (0.86 + rnd() * 0.2), w: s, rot: o * open * 0.72 + jig(6), bend: o * open * (species === "snake" || species === "aloe" || species === "echeveria" ? 0.1 : 1.25), peak: species === "echeveria" ? 0.6 : 0.36 }); front += `<path d="${p}" fill="url(#${id})" class="${i % 3 ? "" : "back"}"/><path class="veins" d="${q}"/>`; });
  if (form === "tree") {
    const r = h, cy = base - r * 1.75 - 14, w = r / 7;
    back += `<path d="M${200 - w} ${base + 3}Q${200 - w * 0.4} ${base - r * 0.6} ${200 - w * 0.6} ${cy}H${200 + w * 0.6}Q${200 + w * 0.4} ${base - r * 0.6} ${200 + w} ${base + 3}Z" fill="#7d5b3e"/>` + (r < 50 ? line(`M226 ${base + 2}V${cy + 10}`, "#b08a5c", 4) + line(`M200 ${base - 42}L226 ${base - 46}`, "#8b6a45", 2.5) : "");
    back += `<g class="crown">${dot(200, cy, r * 0.95, "var(--b)") + dot(200 - r * 0.62, cy + r * 0.24, r * 0.62, "var(--b)") + dot(200 + r * 0.62, cy + r * 0.24, r * 0.62, "var(--b)")}</g>`;
    const count = Math.round(r * 1.5);
    for (let i = 0; i < count; i++) { const a = i * 137.5, q = Math.sqrt((i + 0.5) / count), x = 200 + Math.cos(a * R) * r * 1.22 * q, y = cy + 4 + Math.sin(a * R) * r * 0.92 * q; front += leafAt(x, y, Math.cos(a * R) * 95 * q + jig(50), 0.13 + rnd() * 0.05, i % 3 ? "" : "back"); }
    for (let i = 0; i < (r < 50 ? 3 : 10); i++) { const a = i * 137.5 + 40, q = Math.sqrt((i + 0.7) / (r < 50 ? 4 : 10)) * 0.86; front += fruit(200 + Math.cos(a * R) * r * q * 1.1, cy + 8 + Math.sin(a * R) * r * q * 0.8, r < 50 ? 7 : 8.5); }
    for (let i = 0; i < (r < 50 ? 3 : 7); i++) { const a = i * 137.5 + 120, q = 0.45 + (i % 3) * 0.2; front += bloom(200 + Math.cos(a * R) * r * q, cy + Math.sin(a * R) * r * q * 0.85, 0.75, i * 20); }
  }
  const ground = pot
    ? `<ellipse cx="200" cy="281" rx="78" ry="7" class="shade"/><path d="M152 216H248L238 272Q237 280 228 280H172Q163 280 162 272Z" class="pot"/><path d="M200 216H248L238 272Q237 280 228 280H200Z" class="pot2"/><rect x="145" y="207" width="110" height="17" rx="7" class="rim"/>`
    : `<path d="M0 262Q200 212 400 262V300H0Z" class="grass"/><ellipse cx="200" cy="243" rx="${form === "tree" ? 52 : 70}" ry="10" class="soil"/>`;
  return `<svg class="scene ${tone}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="c1"/><stop offset="1" class="c2"/></linearGradient><g id="${id}l"><path class="stalk" d="M100 160V190"/><path class="stalk" d="${stem}"/><path d="${d}" fill="url(#${id})"/><path class="veins" d="${v}"/></g></defs>
  <rect width="400" height="300" class="sky"/><circle cx="200" cy="140" r="122" class="disc"/>${pot ? "" : ground}<g class="sway">${back}${front}</g>${pot ? ground : ""}</svg>`;
}

// ---------- הפרח מקרוב ----------
export function flower(species) {
  const small = BLOOM[species];
  if (!small && species !== "lemongrass") return "";
  const { d, v, tone } = shapeOf(species), id = nextId(), G = "#4f9254";
  const leafAt = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k}) translate(-100 -190)"><path d="${d}" fill="url(#${id})"/><path class="veins" d="${v}"/></g>`;
  let o = "";
  const fruit = FRUIT[species];
  if (species === "lemongrass") {
    o = line("M200 300Q196 150 214 40", "#8d7a3f", 5);
    for (let i = 0; i < 9; i++) { const y = 210 - i * 19, x = 203 + i * 1.3; for (const m of [-1, 1]) { const L = 62 - i * 3; o += line(`M${x} ${y}Q${x + m * L * 0.5} ${y - 26} ${x + m * L} ${y - 8}`, "#a5533d", 2.4); for (let j = 1; j < 5; j++) o += `<ellipse cx="${F(x + (m * L * j) / 4)}" cy="${F(y - 17 + Math.abs(j - 2) * 5)}" rx="3" ry="8" fill="${j % 2 ? "#b86a4c" : "#8e3f33"}" transform="rotate(${m * 55} ${F(x + (m * L * j) / 4)} ${y - 12})"/>`; } }
  } else if (["monstera", "peacelily"].includes(species)) o = line("M200 300Q204 260 200 236", G, 9) + leafAt(120, 290, -42, 0.8) + leafAt(284, 292, 42, 0.8) + spathe(200, 240, 2.1, species === "monstera" ? "#f6f0d3" : "#fffdf2");
  else if (species === "wormwood") { o = line("M200 300Q205 180 192 50", "#8ea595", 5); [[0, 230, 1], [1, 195, -1], [2, 160, 1], [3, 125, -1], [4, 92, 1], [5, 64, -1]].forEach(([i, y, m]) => { const L = 92 - i * 11; o += line(`M200 ${y}Q${200 + m * L * 0.5} ${y - 12} ${200 + m * L} ${y - 32}`, "#8ea595", 3) + leafAt(200, y, m * -62, 0.36); for (let j = 1; j < 5; j++) o += dot(200 + (m * L * j) / 4, y - 8 * j + 9, 10, "#d9a51e") + dot(198 + (m * L * j) / 4, y - 8 * j + 6, 7.5, "#f7d24d"); }); }
  else if (fruit || ["rose", "jasmine", "bougainvillea", "oleander", "cyclamen", "orchid", "pelargonium", "kalanchoe"].includes(species)) {
    o = line("M190 300Q170 220 176 140", G, 6) + leafAt(178, 250, -68, 0.62) + leafAt(182, 232, 60, 0.62);
    if (fruit) o += line("M186 226Q262 170 290 196", G, 5) + fruit(290, species === "orange-young" || species === "orange" || species === "lemon" || species === "tomato" ? 226 : 230, 34);
    o += small(172, 126, species === "pelargonium" || species === "kalanchoe" ? 4.6 : 7.4, 12);
    if (species.startsWith("orange") || species === "lemon" || species === "raspberry" || species === "strawberry") for (let i = 0; i < 12; i++) { const a = i * 30 * R; o += line(`M${F(172 + Math.cos(a) * 14)} ${F(126 + Math.sin(a) * 14)}L${F(172 + Math.cos(a) * 25)} ${F(126 + Math.sin(a) * 25)}`, "#e6c95c", 1.8) + dot(172 + Math.cos(a) * 26, 126 + Math.sin(a) * 26, 3, "#e0a51f"); }
  } else {
    const kinds = { mint: LILAC, melissa: WHITE, basil: WHITE, sage: ["#7c74d6", "#5d53bd", "#a39df0"], lavender: PURPLE, rosemary: ["#8fa3e6", "#6d84d4"], thyme: PINK, oregano: PINK, verbena: ["#fffdfb", "#d9c6ee"] }, c = kinds[species], bare = species === "lavender";
    o = line("M200 300V60", G, 6) + leafAt(200, bare ? 300 : 268, -58, bare ? 0.5 : 0.6) + leafAt(200, bare ? 300 : 268, 58, bare ? 0.5 : 0.6);
    const slim = { verbena: 0.5, mint: 0.62, basil: 0.7, lavender: 0.72, rosemary: 0.7 }[species] || 1;
    const whorls = species === "melissa" ? 3 : 7;
    for (let i = 0; i < whorls; i++) { const y = 222 - i * (species === "melissa" ? 62 : 27), k = 1 - i * 0.075; if (species === "melissa") o += leafAt(200, y + 10, -76, 0.38 - i * 0.05) + leafAt(200, y + 10, 76, 0.38 - i * 0.05);
      for (const m of [-2, -1, 0, 1, 2]) { const x = 200 + m * 17 * k * slim, yy = y + Math.abs(m) * 4; o += `<g transform="translate(${F(x)} ${F(yy)}) rotate(${m * 24}) scale(${(k * (0.4 + slim * 0.6)).toFixed(2)})"><path d="M-6 8Q0 14 6 8L5 -2H-5Z" fill="#6f9e63"/><ellipse cx="-6" cy="-8" rx="6" ry="9" fill="${c[1]}" transform="rotate(-28 -6 -8)"/><ellipse cx="6" cy="-8" rx="6" ry="9" fill="${c[1]}" transform="rotate(28 6 -8)"/><ellipse cy="-11" rx="6.5" ry="10" fill="${c[0]}" stroke="#2b46331f"/><circle cy="-5" r="2" fill="${(c[2] || "#fff")}"/></g>`; } }
  }
  return `<svg class="scene ${tone}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="c1"/><stop offset="1" class="c2"/></linearGradient></defs><rect width="400" height="300" class="sky"/><circle cx="200" cy="140" r="122" class="disc"/><g class="sway">${o}</g></svg>`;
}
