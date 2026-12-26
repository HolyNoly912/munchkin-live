import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../logic.js";
import { CATALOG } from "../catalog.js";

const P = (summer, winter, ...dates) => dates.reduce((p, d, i) => L.water(p, d, "w" + i, i), { name: "x", summer, winter, events: [] });
const eq = assert.equal;

test("תאריכים: סוף חודש, שנה מעוברת, סוף שנה, שעון קיץ", () => {
  eq(L.addDays("2027-01-31", 1), "2027-02-01");
  eq(L.addDays("2028-02-28", 1), "2028-02-29");
  eq(L.addDays("2026-12-31", 1), "2027-01-01");
  eq(L.diffDays("2027-03-25", "2027-03-27"), 2);
  eq(L.diffDays("2027-10-30", "2027-11-01"), 2);
  eq(L.toKey(new Date(2027, 2, 26, 23, 59)), "2027-03-26");
  eq(L.toKey(new Date(2027, 2, 27, 0, 1)), "2027-03-27");
});
test("עונות", () => {
  for (const [d, s] of [["03-31", "winter"], ["04-01", "summer"], ["10-31", "summer"], ["11-01", "winter"]]) eq(L.seasonOf("2027-" + d), s);
});
test("המועד הבא בתוך עונה", () => {
  eq(L.nextDue(P(7, 10, "2027-07-01"), "2027-07-01"), "2027-07-08");
  eq(L.nextDue(P(7, 10, "2027-01-01"), "2027-01-01"), "2027-01-11");
});
test("מעבר עונה", () => {
  eq(L.dueAfter("2027-03-30", P(7, 14)), "2027-04-06"); // מתקצר בקיץ
  eq(L.dueAfter("2027-03-20", P(7, 14)), "2027-04-01"); // כבר עברו מספיק ימים
  eq(L.dueAfter("2027-10-30", P(7, 14)), "2027-11-13"); // מתארך בחורף
  eq(L.dueAfter("2027-10-24", P(7, 14)), "2027-10-31");
  eq(L.dueAfter("2027-10-30", P(7, 4)), "2027-11-03"); // צמח שצורך יותר בחורף
});
test("איחור נשאר איחור גם כשמתחיל חורף", () => {
  const s = L.statusOf(P(7, 14, "2027-10-20"), "2027-11-02");
  eq(s.group, "late"); eq(s.days, -6);
});
test("השקיה באיחור מחושבת מהיום בפועל", () => {
  eq(L.nextDue(P(7, 10, "2027-07-01", "2027-07-12"), "2027-07-12"), "2027-07-19");
});
test("ביטול מחזיר בדיוק למצב הקודם, גם עם דחייה", () => {
  let p = L.snooze(P(7, 10, "2027-07-01"), 2, "2027-07-08", "s", 5);
  eq(L.nextDue(p, "2027-07-08"), "2027-07-10");
  const w = L.water(p, "2027-07-08", "u", 6);
  eq(L.nextDue(w, "2027-07-08"), "2027-07-15");
  assert.deepEqual(L.removeEvent(w, "u"), p);
});
test("דחייה: מאיחור נספרת מהיום, לפני הזמן נספרת מהמועד", () => {
  const p = P(7, 10, "2027-07-01");
  eq(L.nextDue(L.snooze(p, 1, "2027-07-20", "s", 9), "2027-07-20"), "2027-07-21");
  eq(L.nextDue(L.snooze(p, 1, "2027-07-05", "s", 9), "2027-07-05"), "2027-07-09");
});
test("רישום לאחור לא דוחף אחורה השקיה חדשה יותר", () => {
  eq(L.nextDue(P(7, 10, "2027-07-10", "2027-07-05"), "2027-07-10"), "2027-07-17");
});
test("לחיצה כפולה, צמח חדש, וצמח בלי תדירות", () => {
  const p = P(7, 10, "2027-07-01");
  eq(L.water(p, "2027-07-01", "z", 9), p);
  eq(L.statusOf(P(7, 10), "2027-07-01").group, "today");
  eq(L.nextDue(L.snooze(P(7, 10), 2, "2027-07-01", "s", 1), "2027-07-01"), "2027-07-03");
  eq(L.statusOf(P(null, null, "2027-07-01"), "2027-07-09").group, "none");
});
test("סדר הקבוצות", () => {
  const n = (name, d) => ({ ...P(7, 10, d), name });
  const g = L.groupPlants([n("a", "2027-07-05"), n("b", "2027-07-01"), n("c", "2027-06-20"), n("d", "2027-07-03")], "2027-07-10");
  assert.deepEqual([g.late.map((x) => x.plant.name), g.today.map((x) => x.plant.name), g.soon.map((x) => x.plant.name)], [["c", "b"], ["d"], ["a"]]);
});
test("הרשימה תקינה", () => {
  eq(new Set(CATALOG.map((c) => c.key)).size, CATALOG.length);
  for (const c of CATALOG) {
    assert.ok(L.hasSchedule(c) && c.name && c.amount && c.how && c.check && c.over && c.under, c.key);
    assert.ok(["toxic", "safe", "unknown"].includes(c.toxic), c.key);
  }
});
