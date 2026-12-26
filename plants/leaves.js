// ציור עלים. כל צורה בנויה מלהב אחד או יותר, כך שאפשר לצייר כל צמח בלי קובצי תמונה.
const R = Math.PI / 180, f = (n) => n.toFixed(1);

export function blade({ x = 100, y = 190, len = 165, w = 45, rot = 0, bend = 0, peak = 0.42, teeth = 0, amp = 0, cuts = 0, heart = 0 }) {
  const N = teeth ? teeth * 2 : cuts ? cuts * 8 : 26, k = Math.log(0.5) / Math.log(peak), c = Math.cos(rot * R), s = Math.sin(rot * R);
  const put = (dx, t) => { const lx = dx + bend * t * t, ly = -len * t; return [x + lx * c - ly * s, y + lx * s + ly * c]; };
  const width = (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(t, k)), 0.8);
  const side = [];
  for (let i = 1; i < N; i++) {
    let t = i / N, d = width(t);
    if (teeth) d *= i % 2 ? 1 + amp : 1 - amp;
    if (cuts) { const q = i % 8; if (i > 8 && i < N - 6 && q === 0) d *= 0.34; else if (i > 8 && (q === 1 || q === 7)) d *= 0.93; }
    side.push([d, t - (cuts ? 0.11 * Math.pow(d / w, 2) : 0) - heart * Math.pow(1 - t, 5) * Math.min(1, d / w)]);
  }
  const pts = [put(0, 0), ...side.map(([d, t]) => put(d, t)), put(0, 1), ...side.reverse().map(([d, t]) => put(-d, t))];
  const outline = "M" + pts.map((p) => p.map(f).join(" ")).join("L") + "Z";
  let veins = "M" + [0, 0.25, 0.5, 0.75, 0.96].map((t) => put(0, t).map(f).join(" ")).join("L");
  if (w > 17) for (const t of [0.16, 0.32, 0.48, 0.64, 0.78]) for (const m of [-1, 1]) veins += `M${put(0, t).map(f).join(" ")}L${put(m * width(Math.min(t + 0.1, 0.95)) * 0.74, t + 0.11).map(f).join(" ")}`;
  return [outline, veins];
}
const many = (...bs) => bs.map(blade).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], ["", ""]);
// ענף: עלים קטנים בזוגות לאורך גבעול
function sprig(n, o) {
  const bs = [];
  for (let i = 0; i < n; i++) { const y = 186 - (i * 138) / n, k = 1 - (i / n) * 0.45; for (const m of [-1, 1]) bs.push({ ...o, x: 100, y, len: o.len * k, w: o.w * k, rot: m * o.rot, bend: m * -(o.bend || 0) }); }
  const r = many(...bs, { ...o, x: 100, y: 62, len: o.len * 0.7, w: o.w * 0.65 });
  return [r[0], r[1], "M100 200L100 40"];
}
export const fan = (rots, o) => many(...rots.map((r) => ({ ...o, rot: r, bend: r * (o.curl || 0), y: 198, len: o.len * (1 - Math.abs(r) / 260) })));

const SHAPES = {
  oval: () => blade({ w: 50 }), pointed: () => blade({ w: 44, peak: 0.45 }), long: () => blade({ w: 25, len: 172, peak: 0.38 }),
  serrated: () => blade({ w: 46, teeth: 13, amp: 0.07 }), broad: () => blade({ w: 60, len: 150, peak: 0.36, teeth: 11, amp: 0.06, heart: 0.06 }),
  oblong: () => blade({ w: 33, len: 168, peak: 0.47 }), heart: () => blade({ w: 68, len: 160, peak: 0.32, y: 176, heart: 0.13 }),
  round: () => blade({ w: 72, len: 140, peak: 0.45, teeth: 9, amp: 0.05, heart: 0.1 }),
  split: () => { const b = blade({ w: 88, len: 168, peak: 0.34, y: 178, cuts: 7, heart: 0.15 }); return b; },
  tri: () => many({ y: 150, len: 128, w: 40, teeth: 9, amp: 0.09 }, { y: 154, len: 96, w: 36, rot: 82, teeth: 8, amp: 0.09 }, { y: 154, len: 96, w: 36, rot: -82, teeth: 8, amp: 0.09 }),
  needles: () => sprig(9, { len: 58, w: 4.5, rot: 42, bend: 6 }), tiny: () => sprig(8, { len: 30, w: 9, rot: 58 }), small: () => sprig(5, { len: 52, w: 19, rot: 60 }),
  pinnate: () => sprig(6, { len: 62, w: 14, rot: 62 }),
  feather: () => { const b = []; for (let i = 0; i < 5; i++) for (const m of [-1, 1]) { const y = 170 - i * 25, L = 78 - i * 10; b.push({ y, len: L, w: 5, rot: m * 52 }); for (const j of [0.4, 0.7]) for (const q of [-28, 30]) b.push({ x: 100 + m * Math.sin(52 * R) * L * j, y: y - Math.cos(52 * R) * L * j, len: L * 0.42, w: 4, rot: m * (52 + q) }); } b.push({ y: 66, len: 48, w: 5 }); const r = many(...b); return [r[0], r[1], "M100 200L100 50"]; },
  grass: () => fan([-34, -20, -8, 5, 17, 31], { len: 178, w: 7, peak: 0.4, curl: 0.35 }), sword: () => fan([-16, 0, 15], { len: 185, w: 17, peak: 0.45 }),
  aloe: () => fan([-48, -26, 0, 25, 47], { len: 165, w: 15, peak: 0.25 }), fat: () => many({ y: 196, len: 92, w: 32, rot: -52, peak: 0.6 }, { y: 196, len: 92, w: 32, rot: 52, peak: 0.6 }, { y: 188, len: 118, w: 36, peak: 0.6 }),
};
const KIND = {
  mint: "serrated", basil: "oval", rosemary: "needles", sage: "oblong", lavender: "needles", oregano: "small", thyme: "tiny", verbena: "long", lemongrass: "grass", melissa: "broad",
  parsley: "feather", tomato: "feather", wormwood: "feather", strawberry: "tri", raspberry: "tri", "orange-young": "pointed", orange: "pointed", lemon: "pointed", rose: "tri", pelargonium: "round",
  jasmine: "pinnate", bougainvillea: "oval", oleander: "long", cyclamen: "heart", monstera: "split", pothos: "heart", philodendron: "heart", peacelily: "oblong", ficus: "pointed", dracaena: "grass",
  snake: "sword", zz: "pinnate", spider: "grass", orchid: "oblong", calathea: "oval", fern: "pinnate", aloe: "aloe", jade: "fat", echeveria: "fat", kalanchoe: "round",
};
const SILVER = new Set(["sage", "lavender", "wormwood", "echeveria"]), DEEP = new Set(["monstera", "orange", "orange-young", "ficus", "zz", "snake"]);
const memo = {};
let n = 0;
const xs = (d) => Math.max(...[...d.matchAll(/([-\d.]+) [-\d.]+/g)].map((m) => +m[1]));
// הצורה והגוון של מין מסוים, גם בשביל ציור הצמח השלם
export function shapeOf(species) {
  const shape = KIND[species] || "oval", [d, v, stem = ""] = (memo[shape] ||= SHAPES[shape]());
  return { shape, d, v, stem, tone: SILVER.has(species) ? "silver" : DEEP.has(species) ? "deep" : "fresh" };
}
export const nextId = () => "lf" + ++n;

export function leaf(species, state = "good") {
  const { shape, d, v, stem, tone } = shapeOf(species), id = nextId(), k = Math.min(1.1, (xs(d) - 100) / 88);
  const fit = `transform="translate(100 0) scale(${k.toFixed(2)} 1) translate(-100 0)"`;
  const holes = shape === "split" ? `<g class="holes"><ellipse cx="82" cy="128" rx="4" ry="9" transform="rotate(38 82 128)"/><ellipse cx="118" cy="128" rx="4" ry="9" transform="rotate(-38 118 128)"/><ellipse cx="84" cy="96" rx="3" ry="8" transform="rotate(34 84 96)"/><ellipse cx="116" cy="96" rx="3" ry="8" transform="rotate(-34 116 96)"/></g>` : "";
  return `<svg class="leaf ${tone}" data-state="${state}" viewBox="0 0 200 220" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="c1"/><stop offset="1" class="c2"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath></defs>
  <g class="sway"><g class="droop"><path class="stalk" d="M100 164Q103 198 97 219"/><path class="stalk thin" d="${stem}"/><path d="${d}" fill="url(#${id})"/>
  <g clip-path="url(#${id}c)"><path class="half" d="M100 0H200V220H100Z"/><path class="fx yellow" d="${d}"/><path class="fx crisp" d="${d}"/><g class="fx soft"><g ${fit}><circle cx="66" cy="120" r="15"/><circle cx="130" cy="90" r="11"/><circle cx="116" cy="150" r="14"/><circle cx="52" cy="158" r="10"/></g></g>
  <g class="fx frost"><g ${fit}><path d="M0 0H200V62Q150 92 118 66T40 92L0 70Z"/><circle cx="62" cy="134" r="19"/><circle cx="142" cy="140" r="21"/></g></g><g class="fx burn"><g ${fit}><path class="pale" d="M112 0H220V200Q132 176 142 120T112 0Z"/><path d="M142 20H220V170Q152 150 160 108T142 20Z"/></g></g></g>
  <path class="veins" d="${v}"/>${holes}</g></g></svg>`;
}
