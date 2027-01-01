import { bookDays } from "./plan.js";

// Every book and how many chapters it has.
export const SECTIONS = [
  { title: "Law", books: { "Genesis": 50, "Exodus": 40, "Leviticus": 27, "Numbers": 36, "Deuteronomy": 34 } },
  { title: "History", books: { "Joshua": 24, "Judges": 21, "Ruth": 4, "1 Samuel": 31, "2 Samuel": 24, "1 Kings": 22, "2 Kings": 25, "1 Chronicles": 29, "2 Chronicles": 36, "Ezra": 10, "Nehemiah": 13, "Esther": 10 } },
  { title: "Poetry and wisdom", books: { "Job": 42, "Psalms": 150, "Proverbs": 31, "Ecclesiastes": 12, "Song of Solomon": 8 } },
  { title: "Major prophets", books: { "Isaiah": 66, "Jeremiah": 52, "Lamentations": 5, "Ezekiel": 48, "Daniel": 12 } },
  { title: "Minor prophets", books: { "Hosea": 14, "Joel": 3, "Amos": 9, "Obadiah": 1, "Jonah": 4, "Micah": 7, "Nahum": 3, "Habakkuk": 3, "Zephaniah": 3, "Haggai": 2, "Zechariah": 14, "Malachi": 4 } },
  { title: "Gospels and Acts", books: { "Matthew": 28, "Mark": 16, "Luke": 24, "John": 21, "Acts": 28 } },
  { title: "Paul’s letters", books: { "Romans": 16, "1 Corinthians": 16, "2 Corinthians": 13, "Galatians": 6, "Ephesians": 6, "Philippians": 4, "Colossians": 4, "1 Thessalonians": 5, "2 Thessalonians": 3, "1 Timothy": 6, "2 Timothy": 4, "Titus": 3, "Philemon": 1 } },
  { title: "Other letters and Revelation", books: { "Hebrews": 13, "James": 5, "1 Peter": 5, "2 Peter": 3, "1 John": 5, "2 John": 1, "3 John": 1, "Jude": 1, "Revelation": 22 } },
];
export const BOOKS = Object.assign({}, ...SECTIONS.map((s) => s.books));

const DATES = new Map(Object.keys(BOOKS).flatMap((b) => bookDays(b).flatMap((d) => d.chapters.map((c) => [c, d.date]))));

export const chaptersOf = (book) => Array.from({ length: BOOKS[book] }, (_, i) => `${book} ${i + 1}`);
export const ALL_CHAPTERS = new Set(Object.keys(BOOKS).flatMap(chaptersOf));
export const bookDates = (book) => bookDays(book).map((d) => d.date);

// Chapters with a date in the plan are saved under that date. The rest wait in
// `extra` until their month is added. This sorts a list into the two.
export function sortChapters(chapters) {
  const dated = {};
  const undated = [];
  for (const c of chapters) {
    const date = DATES.get(c);
    if (date) (dated[date] ??= []).push(c);
    else undated.push(c);
  }
  return { dated, undated };
}

export const isRead = (chapter, { progress, extra }) => (DATES.has(chapter) ? (progress[DATES.get(chapter)] || []).includes(chapter) : extra.includes(chapter));

// The same progress with these chapters marked read or unread.
export function markChapters({ progress, extra }, chapters, done) {
  const { dated, undated } = sortChapters(chapters);
  const next = { ...progress };
  for (const [date, list] of Object.entries(dated)) {
    const rest = (next[date] || []).filter((c) => !list.includes(c));
    next[date] = done ? [...rest, ...list] : rest;
    if (!next[date].length) delete next[date];
  }
  const others = extra.filter((c) => !undated.includes(c));
  return { progress: next, extra: done ? [...others, ...undated] : others };
}
