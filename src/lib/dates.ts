// All sample dates are shifted so the prototype always feels "current".
// A date written against an old anchor day keeps its distance to today.

const DAY = 86400000;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export const TODAY = startOfDay(new Date());

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function parseISO(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const fmtShort = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const fmtLong = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function daysFromToday(d: Date) {
  return Math.round((startOfDay(d).getTime() - TODAY.getTime()) / DAY);
}

export function dueLabel(d: Date) {
  const n = daysFromToday(d);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return fmtShort(d);
}

function shift(dateStr: string, anchorISO: string) {
  const src = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? parseISO(dateStr) : startOfDay(new Date(dateStr));
  const diff = Math.round((src.getTime() - parseISO(anchorISO).getTime()) / DAY);
  return addDays(TODAY, diff);
}

/** Sample data written around July 4, 2025 (files, sprint archive). */
export const rel25 = (s: string) => fmtLong(shift(s, "2025-07-04"));
/** Calendar sample data written around March 7, 2026. */
export const cal = (s: string) => iso(shift(s, "2026-03-07"));
/** Release and report sample data written around March 9, 2026. */
export const rel26 = (s: string) => fmtLong(shift(s, "2026-03-09"));

/** Due date n days from today, as Date. */
export const inDays = (n: number) => addDays(TODAY, n);
