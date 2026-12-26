import * as L from "./logic.js";
import { CATALOG, BLANK, STARTERS } from "./catalog.js";
import * as store from "./store.js";
import { GUIDE, STATES } from "./guide.js";
import { leaf } from "./leaves.js";
import { scene, flower } from "./art.js";

const $ = (s, el = document) => el.querySelector(s);
const main = $("#main"), toastEl = $("#toast"), sheet = $("#sheet");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const today = () => L.toKey(new Date());

let state = null, photos = new Map(), shownDay = "", draftPhoto; // undefined = בלי שינוי, null = הסרה

// ---------- ניסוחים ----------
const PLACE = { home: "בבית", yard: "בחצר", "": "מיקום עוד לא נקבע" };
const SOIL = { pot: "בעציץ", ground: "באדמה" };
const fmt = (key, o) => new Intl.DateTimeFormat("he-IL", { timeZone: "UTC", ...o }).format(new Date(key + "T00:00:00Z"));
const longDate = (k) => fmt(k, { weekday: "long", day: "numeric", month: "long" });
const shortDate = (k) => fmt(k, { weekday: "short", day: "numeric", month: "numeric" });
const every = (n) => (n === 1 ? "כל יום" : n === 2 ? "כל יומיים" : `כל ${n} ימים`);
const where = (p) => [PLACE[p.place], SOIL[p.soil]].filter(Boolean).join(", ");
function when(days, due) {
  if (days < 0) return days === -1 ? "באיחור של יום" : days === -2 ? "באיחור של יומיים" : `באיחור של ${-days} ימים`;
  if (days === 0) return "היום";
  if (days === 1) return "מחר";
  if (days === 2) return "מחרתיים";
  return `${shortDate(due)}, בעוד ${days} ימים`;
}

const LEAF = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 42V22M24 31c-9 0-14-5-14-14 9 0 14 5 14 14Zm0-6c0-9 5-15 14-16 0 10-5 16-14 16Z"/></svg>`;
const DROP = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/></svg>`;
const pic = (p, cls = "") => {
  const src = p.photo && photos.get(p.photo);
  return `<span class="pic ${cls}">${src ? `<img src="${esc(src)}" alt="">` : scene(p.species)}</span>`;
};
const toxTag = (p) => (p.toxic === "toxic" ? `<span class="tag warn">רעיל לכלבים</span>` : "");

// ---------- מסך היום ----------
function dueCard({ plant: p, days, due, group }) {
  const never = !L.lastWatering(p);
  return `<article class="card ${group}">
    <a class="top" href="#/plant/${p.id}">${pic(p, "wide-pic")}
      <span class="txt in"><strong class="name">${esc(p.name)}</strong>
      <span class="when">${never && days === 0 ? "עוד לא סומנה השקיה" : when(days, due)}</span>
      <span class="sub">${esc(where(p))}</span></span></a><div class="in more">
    ${p.amount ? `<p class="amount">${DROP}<span>${esc(p.amount)}</span></p>` : ""}
    ${p.how ? `<p class="how">${esc(p.how)}</p>` : ""}
    ${toxTag(p)}
    <div class="btns"><button class="primary" data-act="water" data-id="${p.id}">השקיתי</button>
    <button data-act="snooze" data-id="${p.id}">האדמה עוד לחה</button></div></div></article>`;
}
const row = (p, sub, extra = "") => `<li><a class="row" href="#/plant/${p.id}">${pic(p, "small")}
  <span class="txt"><strong>${esc(p.name)}</strong><span class="when">${esc(sub)}</span>${extra}</span></a></li>`;
const section = (title, body) => (body ? `<section><h2>${title}</h2>${body}</section>` : "");

// ---------- הגבעול החי: עלה לכל צמח ----------
let picked = null, justWatered = null;
const mood = (g) => (g === "late" ? "under" : g === "today" ? "thirsty" : "good");
function vine(t) {
  const order = { late: 0, today: 1, soon: 2, later: 3, none: 4 };
  const list = state.plants.map((p) => ({ p, s: L.statusOf(p, t) })).sort((a, b) => order[a.s.group] - order[b.s.group] || (a.s.days ?? 0) - (b.s.days ?? 0));
  return `<div class="vine" role="group" aria-label="עלה לכל צמח">${list.map(({ p, s }, i) => `<button class="${i % 2 ? "down" : "up"} ${s.group === "none" ? "open" : ""} ${justWatered === p.id ? "fresh-water" : ""}" data-act="leaf" data-id="${p.id}" aria-pressed="${picked === p.id}" aria-label="${esc(p.name)}, ${s.due ? when(s.days, s.due) : "חסרה תדירות"}">
    <svg class="twig" viewBox="0 0 100 112" preserveAspectRatio="none" aria-hidden="true"><path d="M0 56Q50 ${i % 2 ? 66 : 46} 100 56"/></svg>${leaf(p.species, mood(s.group))}</button>`).join("")}</div><div class="cap" id="cap" aria-live="polite">${caption(t)}</div>`;
}
function caption(t) {
  const p = picked && find(picked);
  if (p) { const s = L.statusOf(p, t); return `<span><strong>${esc(p.name)}</strong>${s.due ? when(s.days, s.due) : "חסרה תדירות"}</span><a href="#/plant/${p.id}">לכרטיס</a>`; }
  const n = state.plants.filter((x) => ["late", "today"].includes(L.statusOf(x, t).group)).length;
  return `<span><strong>${n === 0 ? "כולם מסודרים להיום" : n === 1 ? "צמח אחד מחכה לבדיקה" : `${n} צמחים מחכים לבדיקה`}</strong>אפשר לגעת בעלה</span>`;
}

function viewToday() {
  const t = today(), g = L.groupPlants(state.plants, t);
  const done = state.plants.filter((p) => L.wateredOn(p, t));
  const care = (p) => `<span class="sub">${esc(where(p))}</span><span class="sub">${esc([p.amount, p.how].filter(Boolean).join(". "))}</span>`;
  const installed = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  const hint = !installed && /iPhone|iPad/.test(navigator.userAgent)
    ? `<p class="note"><strong>לפני שמזינים צמחים:</strong> להתקין דרך כפתור השיתוף ואז ״הוספה למסך הבית״. מה שנשמר כאן בספארי לא יעבור לאפליקציה המותקנת.</p>` : "";
  const nothing = !g.late.length && !g.today.length;
  return `<header class="hero"><p class="date">${longDate(t)}</p><h1>מה להשקות היום</h1>${state.plants.length ? vine(t) : ""}</header>${hint}
    ${nothing && state.plants.length ? `<div class="empty">${LEAF}<p><strong>אין מה להשקות היום</strong></p></div>` : ""}
    ${!state.plants.length ? `<div class="empty">${LEAF}<p><strong>עוד אין צמחים</strong></p><a class="btn primary" href="#/add">הוספת צמח</a></div>` : ""}
    ${section("באיחור", g.late.map(dueCard).join(""))}
    ${section("היום", g.today.map(dueCard).join(""))}
    ${section("הושקו היום", done.length ? `<ul class="list">${done.map((p) => `<li class="done"><a class="row" href="#/plant/${p.id}">${pic(p, "small")}<span class="txt"><strong>${esc(p.name)}</strong></span></a>
      <button data-act="undo" data-id="${p.id}" data-ev="${L.wateredOn(p, t).id}">ביטול</button></li>`).join("")}</ul>` : "")}
    ${section("בימים הקרובים", g.soon.length ? `<ul class="list">${g.soon.map((x) => row(x.plant, when(x.days, x.due), care(x.plant))).join("")}</ul>` : "")}
    ${section("חסרה תדירות", g.none.length ? `<ul class="list">${g.none.map((x) => row(x.plant, "צריך לקבוע כל כמה זמן להשקות", care(x.plant))).join("")}</ul>` : "")}
    <p class="foot">התדירות היא נקודת פתיחה. תמיד לבדוק את האדמה לפני שמשקים.</p>`;
}

// ---------- כל הצמחים ----------
function viewPlants() {
  const t = today();
  const list = [...state.plants].sort((a, b) => a.name.localeCompare(b.name, "he"));
  return `<header><h1>הצמחים שלי</h1></header>
    <a class="btn primary wide" href="#/add">הוספת צמח</a>
    <ul class="tiles">${list.map((p) => { const s = L.statusOf(p, t); return `<li><a class="tile" href="#/plant/${p.id}">${pic(p)}<span class="txt"><strong>${esc(p.name)}</strong><span class="when">${s.due ? when(s.days, s.due) : "חסרה תדירות"}</span><span class="sub">${esc(where(p))}</span>${toxTag(p)}</span></a></li>`; }).join("")}</ul>`;
}

// ---------- כרטיס צמח ----------
const TOX = { toxic: "רעיל לכלבים", safe: "לא רעיל לכלבים", unknown: "רעילות לכלבים: לא ידוע" };
// במה עם לשוניות: הצמח, העלה והפרח, ותמונה שלי אם יש
function stage(p, tab, point = 0) {
  const g = GUIDE[p.species], mine = p.photo && photos.get(p.photo), bloom = p.species && flower(p.species);
  const tabs = [mine && ["mine", "התמונה שלי"], ["plant", "הצמח"], p.species && ["leaf", "העלה"], bloom && ["bloom", "הפרח"]].filter(Boolean);
  tab = tab || tabs[0][0];
  const pt = g?.points[point];
  const view = tab === "mine" ? `<img src="${esc(mine)}" alt="${esc(p.name)}">` : tab === "bloom" ? bloom : tab === "plant" ? scene(p.species)
    : `<div class="leafbox"><div class="fig">${leaf(p.species)}${g ? g.points.map((x, i) => `<button class="spot p${i}" data-act="stage" data-id="${p.id}" data-tab="leaf" data-point="${i}" aria-pressed="${i === point}" aria-label="${esc(x[0])}">${i + 1}</button>`).join("") : ""}</div></div>`;
  const say = tab === "mine" ? "" : !p.species ? `<strong>איור כללי</strong>אפשר להוסיף תמונה שלך דרך ״עריכה״.` : tab === "bloom" ? `<strong>הפרח</strong>${g ? g.flower : "כך נראית הפריחה."}` : tab === "leaf" ? (g ? `<strong>${pt[0]}</strong>${pt[1]}` : `<strong>העלה</strong>צורת העלה באיור היא כללית.`) : `<strong>איך מזהים</strong>${g ? g.look : "כך נראה הצמח באופן כללי."}`;
  return `<div class="view">${view}</div>${tabs.length > 1 ? `<div class="tabs">${tabs.map(([k, l]) => `<button data-act="stage" data-id="${p.id}" data-tab="${k}" aria-pressed="${k === tab}">${l}</button>`).join("")}</div>` : ""}${say ? `<p class="say" aria-live="polite">${say}</p>` : ""}`;
}
function lab(p, key = "good") {
  const [, , see, act] = STATES.find((x) => x[0] === key);
  return `<div class="view"><div class="leafbox"><div class="fig">${leaf(p.species, key)}</div></div></div>
    <div class="states">${STATES.map(([k, l]) => `<button data-act="lab" data-id="${p.id}" data-key="${k}" aria-pressed="${k === key}">${l}</button>`).join("")}</div>
    <div class="say" aria-live="polite"><p><strong>מה רואים</strong>${esc(see(p) || "עלים שמשנים צבע או נעשים רכים.")}</p><p class="do">${act}</p></div>`;
}
const candidates = (p) => (!p.species && p.candidates?.length ? `<section><h2>מה הצמח הזה?</h2><p class="sub">להחליק הצידה ולהשוות לצמח שלך.</p><div class="cands">${p.candidates.map((k) => { const c = CATALOG.find((x) => x.key === k), g = GUIDE[k]; return `<article class="cand">${scene(k)}<div class="in"><strong class="name">${esc(c.name)}</strong><span>${g.look}</span><ul>${g.points.map((x) => `<li>${x[1]}</li>`).join("")}</ul>${toxTag(c)}<button class="primary wide" data-act="identify" data-id="${p.id}" data-key="${k}">זה הצמח שלי</button></div></article>`; }).join("")}</div></section>` : "");

function viewPlant(p) {
  const t = today(), s = L.statusOf(p, t), done = L.wateredOn(p, t), last = L.lastWatering(p);
  const info = (title, text) => (text ? `<div class="info"><h3>${title}</h3><p>${esc(text)}</p></div>` : "");
  const events = L.sortEvents(p.events).reverse();
  return `<header class="bar"><a class="back" href="#/plants">חזרה</a><a class="back" href="#/edit/${p.id}">עריכה</a></header>
    <div class="stage" id="stage">${stage(p)}</div>
    <h1>${esc(p.name)}</h1>
    <p class="sub">${esc([p.kind, where(p), p.place === "yard" ? (p.rain === null ? "חשיפה לגשם עוד לא נקבעה" : p.rain ? "חשוף לגשם" : "מוגן מגשם") : ""].filter(Boolean).join(" · "))}</p>
    <p class="note ${p.toxic === "toxic" ? "danger" : ""}"><strong>${TOX[p.toxic]}.</strong> ${esc(p.toxic === "unknown" ? `${p.toxicNote} עד שבודקים, עדיף להרחיק מהכלבים.` : p.toxicNote)}</p>
    <section class="status ${s.group}">
      <h2>ההשקיה הבאה</h2>
      <p class="next">${s.due ? when(s.days, s.due) : "חסרה תדירות"}</p>
      <p class="sub">${last ? `הושקה לאחרונה: ${longDate(last.date)}` : "עוד לא סומנה השקיה"}</p>
      <div class="btns">${done
        ? `<button data-act="undo" data-id="${p.id}" data-ev="${done.id}">ביטול ההשקיה של היום</button>`
        : `<button class="primary" data-act="water" data-id="${p.id}">השקיתי</button>`}
      ${s.due && !done ? `<button data-act="snooze" data-id="${p.id}">האדמה עוד לחה</button>` : ""}</div>
      <button class="link" data-act="other-day" data-id="${p.id}">השקיתי ביום אחר</button>
    </section>
    ${candidates(p)}
    <section><h2>מה העלה מספר</h2><div class="stage lab" id="lab">${lab(p)}</div></section>
    <section><h2>כל כמה זמן</h2>${L.hasSchedule(p)
      ? `<dl class="freq"><div><dt>קיץ</dt><dd>${every(p.summer)}</dd></div><div><dt>חורף</dt><dd>${every(p.winter)}</dd></div></dl><p class="sub">קיץ: אפריל עד אוקטובר. חורף: נובמבר עד מרץ.</p>`
      : `<a class="btn wide" href="#/edit/${p.id}">קביעת תדירות</a>`}</section>
    <section>${info("כמה מים", p.amount)}${info("איך משקים", p.how)}${info("איך בודקים אם צריך", p.check)}</section>
    <section><h2><label for="notes">ההערות שלי</label></h2>
      <textarea id="notes" rows="4" placeholder="למשל: הועבר לעציץ גדול">${esc(p.notes)}</textarea>
      <button class="wide" data-act="notes" data-id="${p.id}">שמירת הערות</button></section>
    <section><h2>היסטוריה</h2>${events.length ? `<ul class="hist">${events.map((e) => `<li><span>${longDate(e.date)}<br><b>${e.type === "water" ? "הושקה" : `האדמה הייתה לחה, נדחה ל${shortDate(e.until)}`}</b></span>
      <button data-act="del-event" data-id="${p.id}" data-ev="${e.id}">מחיקה</button></li>`).join("")}</ul>` : `<p class="sub">עוד אין רישומים.</p>`}</section>
    <button class="danger-btn wide" data-act="delete" data-id="${p.id}">מחיקת הצמח</button>`;
}

// ---------- הוספה ועריכה ----------
const viewAdd = () => `<header class="bar"><a class="back" href="#/plants">חזרה</a></header><h1>הוספת צמח</h1>
  <a class="btn wide" href="#/new">הוספה ידנית</a>
  <label class="field"><span>חיפוש ברשימה</span><input type="search" id="search" autocomplete="off"></label>
  <ul class="list" id="catalog">${CATALOG.map((c) => `<li data-name="${esc(c.name + " " + c.kind.toLowerCase())}"><a class="row" href="#/new/${c.key}">${pic({ species: c.key }, "small")}<span class="txt"><strong>${esc(c.name)}</strong>
    <span class="sub"><bdi>${esc(c.kind)}</bdi></span>${toxTag(c)}</span></a></li>`).join("")}</ul><p class="sub" id="nores" hidden>לא נמצא. אפשר להוסיף ידנית.</p>`;

function viewForm(p, isNew) {
  const text = (n, label, extra = "") => `<label class="field"><span>${label}</span><input name="${n}" value="${esc(p[n])}" ${extra}></label>`;
  const area = (n, label) => `<label class="field"><span>${label}</span><textarea name="${n}" rows="3">${esc(p[n])}</textarea></label>`;
  const radio = (n, label, opts) => `<fieldset><legend>${label}</legend><div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${n}" value="${v}" ${String(p[n]) === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>`;
  const num = (n, label) => text(n, label, `type="number" inputmode="numeric" min="1" max="120" step="1"`);
  return `<header class="bar"><a class="back" href="${isNew ? "#/add" : "#/plant/" + p.id}">ביטול</a></header><h1>${isNew ? "צמח חדש" : "עריכת צמח"}</h1>
  <form id="form" novalidate data-id="${p.id || ""}">
    <div class="photo"><span id="preview">${pic(p, "big")}</span>
      <label class="btn wide">בחירת תמונה<input type="file" accept="image/*" id="photo"></label>
      <button type="button" class="link" data-act="photo-remove" ${p.photo ? "" : "hidden"}>הסרת התמונה</button></div>
    ${text("name", "שם", `maxlength="60" autocomplete="off"`)}${text("kind", "סוג", `maxlength="80" autocomplete="off"`)}
    ${radio("place", "איפה", [["home", "בבית"], ["yard", "בחצר"]])}
    ${radio("soil", "שתול ב", [["pot", "עציץ"], ["ground", "אדמה"]])}
    ${radio("rain", "חשוף לגשם", [["true", "כן"], ["false", "לא"]])}
    <div class="two">${num("summer", "קיץ: כל כמה ימים")}${num("winter", "חורף: כל כמה ימים")}</div>
    ${isNew ? `<label class="field"><span>הושקה לאחרונה (לא חובה)</span><input type="date" name="last" max="${today()}"></label>` : ""}
    ${radio("toxic", "רעיל לכלבים", [["toxic", "כן"], ["safe", "לא"], ["unknown", "לא ידוע"]])}
    ${text("amount", "כמה מים")}${area("how", "איך משקים")}${area("check", "איך בודקים אם צריך")}${area("over", "סימנים ליותר מדי מים")}${area("under", "סימנים לפחות מדי מים")}
    <p class="error" id="err" role="alert" hidden></p>
    <button class="primary wide">שמירה</button></form>`;
}

async function submitForm(form) {
  const f = new FormData(form), id = form.dataset.id, old = find(id);
  const base = old || form.base;
  const next = { ...base };
  for (const k of ["name", "kind", "amount", "how", "check", "over", "under"]) next[k] = f.get(k).trim();
  for (const k of ["place", "soil", "toxic"]) next[k] = f.get(k) || base[k];
  next.rain = f.has("rain") ? f.get("rain") === "true" : base.rain;
  if (next.toxic !== base.toxic) next.toxicNote = "";
  const fail = (msg, name) => { const e = $("#err"); e.textContent = msg; e.hidden = false; form.elements[name].focus(); };
  if (!next.name) return fail("חסר שם לצמח.", "name");
  for (const k of ["summer", "winter"]) {
    const input = form.elements[k], n = Number(input.value);
    if (input.validity.badInput || (input.value && !(Number.isInteger(n) && n >= 1 && n <= 120))) return fail("התדירות צריכה להיות מספר שלם בין 1 ל-120.", k);
    next[k] = input.value ? n : null;
  }
  if (!next.summer !== !next.winter) return fail("צריך למלא גם קיץ וגם חורף, או להשאיר את שניהם ריקים.", next.summer ? "winter" : "summer");
  const last = f.get("last");
  if (last && last > today()) return fail("תאריך ההשקיה לא יכול להיות בעתיד.", "last");

  const opts = {};
  if (draftPhoto !== undefined) {
    if (base.photo) opts.dropPhoto = base.photo;
    next.photo = null;
    if (draftPhoto) { next.photo = uid(); opts.putPhoto = { id: next.photo, data: draftPhoto }; }
  }
  let saved = old ? next : { ...next, id: uid(), events: [] };
  if (!old && last) saved = L.water(saved, last, uid(), Date.now());
  const plants = old ? state.plants.map((p) => (p.id === id ? saved : p)) : [...state.plants, saved];
  if (await commit({ ...state, plants }, opts)) { location.replace("#/plant/" + saved.id); toast("נשמר"); }
}

function shrink(file) { // מקטינים כדי שהתמונות לא יתפסו מקום רב
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("image")); };
    img.src = url;
  });
}

// ---------- שמירה ----------
const find = (id) => state.plants.find((p) => p.id === id);
async function commit(next, opts = {}) { // המסך מתעדכן רק אחרי שהשמירה הצליחה
  try { await store.save(next, opts); }
  catch (e) { console.error(e); toast("השמירה נכשלה, ושום דבר לא השתנה. כדאי לפנות מקום בטלפון ולנסות שוב."); return false; }
  if (opts.dropPhoto) photos.delete(opts.dropPhoto);
  if (opts.putPhoto) photos.set(opts.putPhoto.id, opts.putPhoto.data);
  state = next;
  return true;
}
async function change(id, fn) {
  const p = find(id);
  if (!p) return null;
  const n = fn(p);
  if (n === p || !(await commit({ ...state, plants: state.plants.map((x) => (x.id === id ? n : x)) }))) return null;
  render();
  return n;
}

let toastTimer;
function toast(msg, undo) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-act="undo" data-id="${undo.id}" data-ev="${undo.ev}">ביטול</button>` : ""}`;
  toastEl.hidden = false;
  toastTimer = setTimeout(() => (toastEl.hidden = true), undo ? 8000 : 5000);
}
function ask(title, body, buttons) {
  sheet.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${body}${buttons.map(([v, l, c = ""]) => `<button value="${v}" class="wide ${c}">${l}</button>`).join("")}<button value="" class="wide link">ביטול</button></form>`;
  sheet.returnValue = "";
  sheet.showModal();
  return new Promise((ok) => sheet.addEventListener("close", () => ok(sheet.returnValue), { once: true }));
}

async function markWater(id, date) {
  const ev = uid(), n = await change(id, (p) => L.water(p, date, ev, Date.now()));
  if (!n) return;
  const s = L.statusOf(n, today());
  toast(`${n.name}: ההשקיה נרשמה.${s.due ? ` הבאה: ${when(s.days, s.due)}.` : ""}`, { id, ev });
}

function drip(btn) { // טיפות מים קטנות מהכפתור
  if (!btn || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = btn.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const d = document.createElement("i");
    d.className = "drip"; d.style.left = `${r.left + (r.width * (i + 0.5)) / 8}px`; d.style.top = `${r.top}px`; d.style.animationDelay = `${(i * 37) % 160}ms`;
    d.addEventListener("animationend", () => d.remove());
    document.body.append(d);
  }
}
const busy = new Set();
const actions = {
  water({ id }, btn) { drip(btn); justWatered = picked = id; return markWater(id, today()).finally(() => (justWatered = null)); },
  leaf({ id }) {
    picked = picked === id ? null : id;
    for (const b of document.querySelectorAll(".vine button")) b.setAttribute("aria-pressed", b.dataset.id === picked);
    $("#cap").innerHTML = caption(today());
  },
  stage({ id, tab, point }) {
    $("#stage").innerHTML = stage(find(id), tab, Number(point || 0));
    $(point ? `.spot.p${point}` : `.tabs [data-tab=${tab}]`)?.focus({ preventScroll: true });
  },
  lab({ id, key }) {
    const p = find(id), box = $("#lab"), art = $(".leaf", box), t = document.createElement("div");
    t.innerHTML = lab(p, key);
    art.dataset.state = key; // העלה עצמו נשאר, כדי שהשינוי יהיה הדרגתי
    $(".states", box).replaceWith($(".states", t));
    $(`.states [data-key=${key}]`, box).focus({ preventScroll: true });
    $(".say", box).replaceWith($(".say", t));
  },
  async identify({ id, key }) {
    const { key: species, name, place, soil, rain, ...care } = CATALOG.find((c) => c.key === key);
    if (!(await ask(`זה ${name}?`, "<p>אמלא את ההשקיה, הטיפול והרעילות לכלבים. השם, ההערות וההיסטוריה שלך יישארו.</p>", [["yes", "כן, למלא", "primary"]]))) return;
    if (await change(id, (p) => ({ ...p, ...care, species, candidates: null }))) { scrollTo(0, 0); toast("הפרטים מולאו. אפשר לשנות דרך ״עריכה״."); }
  },
  async snooze({ id }) {
    const n = Number(await ask("האדמה עוד לחה", "<p>מתי לבדוק שוב?</p>", [["1", "לדחות ביום", "primary"], ["2", "לדחות ביומיים", "primary"]]));
    if (!n) return;
    const ev = uid(), p = await change(id, (x) => L.snooze(x, n, today(), ev, Date.now()));
    if (p) { const s = L.statusOf(p, today()); toast(`${p.name}: נדחה. לבדוק ${when(s.days, s.due)}.`, { id, ev }); }
  },
  async undo({ id, ev }) { if (await change(id, (p) => L.removeEvent(p, ev))) toast("בוטל"); },
  async "del-event"({ id, ev }) {
    if (await ask("למחוק את הרישום?", "<p>המועד הבא יחושב מחדש.</p>", [["yes", "מחיקה", "danger-btn"]])) { if (await change(id, (p) => L.removeEvent(p, ev))) toast("הרישום נמחק"); }
  },
  async "other-day"({ id }) {
    const t = today();
    const p = ask("מתי השקית?", `<label class="field"><span>תאריך</span><input type="date" id="other" max="${t}" value="${L.addDays(t, -1)}"></label>`, [["yes", "שמירה", "primary"]]);
    const input = $("#other");
    if (!(await p)) return;
    const d = input.value;
    if (!d || d > t) return toast("צריך לבחור תאריך שכבר עבר.");
    if (L.wateredOn(find(id), d)) return toast("כבר רשומה השקיה ביום הזה.");
    await markWater(id, d);
  },
  async notes({ id }) { const v = $("#notes").value.trim(); if (await change(id, (p) => ({ ...p, notes: v }))) toast("ההערות נשמרו"); },
  async delete({ id }) {
    const p = find(id);
    if (!(await ask(`למחוק את ${p.name}?`, "<p>גם התמונה, ההערות וההיסטוריה יימחקו. אי אפשר לשחזר.</p>", [["yes", "מחיקת הצמח", "danger-btn"]]))) return;
    if (await commit({ ...state, plants: state.plants.filter((x) => x.id !== id) }, { dropPhoto: p.photo })) { location.replace("#/plants"); toast("הצמח נמחק"); }
  },
  "photo-remove"(_, btn) { draftPhoto = null; $("#photo").value = ""; $("#preview").innerHTML = pic({ species: $("#form").base?.species ?? find($("#form").dataset.id)?.species }, "big"); btn.hidden = true; },
};

document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const key = b.dataset.act + (b.dataset.id || "");
  if (busy.has(key)) return;
  busy.add(key);
  try { if (b.closest("#toast")) toastEl.hidden = true; await actions[b.dataset.act](b.dataset, b); } finally { busy.delete(key); }
});
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "form") return;
  e.preventDefault();
  if (busy.has("form")) return;
  busy.add("form");
  try { await submitForm(e.target); } finally { busy.delete("form"); }
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "search") return;
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  for (const li of document.querySelectorAll("#catalog li")) { li.hidden = !li.dataset.name.includes(q); n += !li.hidden; }
  $("#nores").hidden = n > 0;
});
document.addEventListener("change", async (e) => {
  if (e.target.id !== "photo" || !e.target.files[0]) return;
  try {
    const data = await shrink(e.target.files[0]);
    if (!$("#preview")) return;
    draftPhoto = data;
    $("#preview").innerHTML = `<span class="pic big"><img src="${data}" alt=""></span>`;
    $("[data-act=photo-remove]").hidden = false;
  } catch { toast("לא הצלחתי לפתוח את התמונה. אפשר לנסות תמונה אחרת."); }
});

// ---------- ניווט ----------
function render() {
  const [, page = "", arg] = location.hash.split("/");
  shownDay = today();
  draftPhoto = undefined;
  if (page === "edit" || page === "new") toastEl.hidden = true; // שלא תסתיר את כפתור השמירה
  const p = find(arg);
  if ((page === "plant" || page === "edit") && !p) return location.replace("#/plants");
  main.innerHTML = page === "plants" ? viewPlants() : page === "plant" ? viewPlant(p) : page === "edit" ? viewForm(p, false)
    : page === "add" ? viewAdd() : page === "new" ? viewForm(BLANK, true) : viewToday();
  if (page === "new") {
    const { key, ...c } = CATALOG.find((x) => x.key === arg) || {};
    const base = { ...BLANK, ...c, ...(key && { species: key }) };
    main.innerHTML = viewForm(base, true);
    $("#form").base = base;
  }
  for (const a of document.querySelectorAll("nav a")) {
    const on = a.hash === (page ? "#/plants" : "#/");
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  }
}
addEventListener("hashchange", () => { if (sheet.open) sheet.close(""); render(); scrollTo(0, 0); });

// אם האפליקציה נשארה פתוחה מעבר לחצות, מרעננים. טופס או הערות פתוחים לא נמחקים.
const refreshDay = () => { if (state && shownDay !== today() && !sheet.open && !$("#form") && !$("#notes:focus")) render(); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshDay(); });
setInterval(refreshDay, 60000);

try {
  const d = await store.load();
  photos = d.photos;
  state = d.state;
  if (!state) {
    state = { version: 1, plants: STARTERS.map((s) => ({ ...s, id: uid(), events: [] })) };
    await store.save(state);
  }
  render();
  navigator.storage?.persist?.().catch(() => {});
} catch (e) {
  console.error(e);
  main.innerHTML = `<h1>לא הצלחתי לפתוח את הנתונים</h1><p>לסגור את האפליקציה ולפתוח שוב. אם פתחת בגלישה פרטית, לעבור לחלון רגיל.</p>`;
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(console.error);
