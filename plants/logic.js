// חישובי תאריכים והשקיה. קובץ טהור: בלי מסך ובלי שמירה, כדי שאפשר יהיה לבדוק אותו.
// תאריך נשמר כטקסט YYYY-MM-DD לפי השעון המקומי, ולכן שעון קיץ לא משפיע.

export const UPCOMING_DAYS = 7;

export function toKey(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const dayNum = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 864e5;
};
export const addDays = (key, n) => new Date((dayNum(key) + n) * 864e5).toISOString().slice(0, 10);
export const diffDays = (from, to) => dayNum(to) - dayNum(from);

// קיץ: אפריל עד אוקטובר. חורף: נובמבר עד מרץ.
export function seasonOf(key) {
  const m = Number(key.slice(5, 7));
  return m >= 4 && m <= 10 ? "summer" : "winter";
}

export const hasSchedule = (p) => p.summer > 0 && p.winter > 0;

// היום הראשון שבו עברו מספיק ימים לפי התדירות של העונה באותו יום.
// כך מעבר עונה באמצע ההמתנה משנה את המועד מעצמו.
export function dueAfter(last, p) {
  const max = Math.max(p.summer, p.winter);
  for (let n = 1; n < max; n++) {
    const day = addDays(last, n);
    if (n >= p[seasonOf(day)]) return day;
  }
  return addDays(last, max);
}

export const sortEvents = (events) =>
  [...events].sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);

export const waterings = (p) => sortEvents(p.events).filter((e) => e.type === "water");
export const lastWatering = (p) => waterings(p).at(-1) || null;

// המועד הבא נגזר תמיד מההיסטוריה, ולכן ביטול הוא פשוט הסרת הרישום.
export function nextDue(p, today) {
  if (!hasSchedule(p)) return null;
  const events = sortEvents(p.events);
  const lastIdx = events.findLastIndex((e) => e.type === "water");
  const snooze = events.slice(lastIdx + 1).findLast((e) => e.type === "snooze");
  if (lastIdx < 0) return snooze && snooze.until > today ? snooze.until : today;
  const due = dueAfter(events[lastIdx].date, p);
  return snooze && snooze.until > due ? snooze.until : due;
}

export function statusOf(p, today) {
  const due = nextDue(p, today);
  if (!due) return { group: "none", due: null, days: null };
  const days = diffDays(today, due);
  const group = days < 0 ? "late" : days === 0 ? "today" : days <= UPCOMING_DAYS ? "soon" : "later";
  return { group, due, days };
}

export function groupPlants(plants, today) {
  const g = { late: [], today: [], soon: [], later: [], none: [] };
  for (const plant of plants) {
    const s = statusOf(plant, today);
    g[s.group].push({ plant, ...s });
  }
  for (const k in g)
    g[k].sort((a, b) => (a.days ?? 0) - (b.days ?? 0) || a.plant.name.localeCompare(b.plant.name, "he"));
  return g;
}

const withEvent = (p, e) => ({ ...p, events: sortEvents([...p.events, e]) });

export const wateredOn = (p, date) => p.events.find((e) => e.type === "water" && e.date === date) || null;

export function water(p, date, id, at) {
  if (wateredOn(p, date)) return p; // לחיצה כפולה לא נרשמת פעמיים
  return withEvent(p, { id, type: "water", date, at });
}

// דחייה מהיום, או מהמועד הבא אם הוא עוד לפנינו
export function snooze(p, days, today, id, at) {
  const due = nextDue(p, today);
  if (!due) return p;
  const base = due > today ? due : today;
  return withEvent(p, { id, type: "snooze", date: today, until: addDays(base, days), at });
}

export const removeEvent = (p, id) => ({ ...p, events: p.events.filter((e) => e.id !== id) });
