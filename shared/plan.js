import { MONTHS } from "./plan-data.js";

export const YEAR = 2027;
const DAY_MS = 86400000;

// Dates are "YYYY-MM-DD" strings in the reader's own time zone.
export function addDays(date, n) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const t = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === value;
}

export function dayOfYear(date) {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.UTC(YEAR, 0, 1)) / DAY_MS) + 1;
}

// "Genesis 49-50; Exodus 1" -> ["Genesis 49", "Genesis 50", "Exodus 1"]
export function expand(reference) {
  return reference.split(";").flatMap((part) => {
    const [, book, from, to] = part.trim().match(/^(.+?) (\d+)(?:-(\d+))?$/);
    const out = [];
    for (let c = Number(from); c <= Number(to || from); c++) out.push(`${book} ${c}`);
    return out;
  });
}

const PLAN = new Map();
for (const [month, { theme, days }] of Object.entries(MONTHS)) {
  days.forEach((reference, i) => {
    const date = `${YEAR}-${month}-${String(i + 1).padStart(2, "0")}`;
    PLAN.set(date, { date, theme, reference: reference.replace(/-/g, "–"), chapters: expand(reference) });
  });
}

export const PLAN_DATES = [...PLAN.keys()].sort();
export const readingFor = (date) => PLAN.get(date) || null;

// The days that read a book, each with only that book's chapters.
export const bookDays = (book) =>
  PLAN_DATES.map((date) => ({ date, chapters: PLAN.get(date).chapters.filter((c) => splitChapter(c).book === book) })).filter((d) => d.chapters.length);

export function splitChapter(chapter) {
  const i = chapter.lastIndexOf(" ");
  return { book: chapter.slice(0, i), number: Number(chapter.slice(i + 1)) };
}

// progress: { "2027-01-01": ["Genesis 1", ...] }
export function countRead(progress, date) {
  const plan = PLAN.get(date);
  if (!plan) return 0;
  const read = new Set(progress[date] || []);
  return plan.chapters.filter((c) => read.has(c)).length;
}

export function isComplete(progress, date) {
  const plan = PLAN.get(date);
  return Boolean(plan) && countRead(progress, date) === plan.chapters.length;
}

// Consecutive finished days up to today. An unfinished today doesn't break the
// streak, and days with no reading in the plan are skipped.
export function streak(progress, today) {
  const dates = PLAN_DATES.filter((d) => d <= today);
  if (dates.at(-1) === today && !isComplete(progress, today)) dates.pop();
  let n = 0;
  while (dates.length && isComplete(progress, dates.pop())) n++;
  return n;
}

export const missedDays = (progress, today) =>
  PLAN_DATES.filter((d) => d < today && !isComplete(progress, d));
