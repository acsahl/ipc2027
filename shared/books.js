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

const DAYS = Object.fromEntries(Object.keys(BOOKS).map((b) => [b, bookDays(b)]));

// Where a reader is in a book. Books the plan has dates for go by their chapters.
// The rest can only be checked off whole, and are kept in `checked`.
export function bookState(book, progress, checked) {
  const days = DAYS[book];
  const chapters = days.flatMap((d) => d.chapters.filter((c) => (progress[d.date] || []).includes(c)));
  const total = BOOKS[book];
  const done = chapters.length === total || checked.includes(book);
  return { days, chapters, total, done, read: done ? total : chapters.length };
}

// progress with exactly these chapters of the book read, and other books untouched.
export function withBook(progress, book, chapters) {
  const next = { ...progress };
  for (const d of DAYS[book]) {
    const rest = (next[d.date] || []).filter((c) => !d.chapters.includes(c));
    const day = [...rest, ...d.chapters.filter((c) => chapters.includes(c))];
    if (day.length) next[d.date] = day;
    else delete next[d.date];
  }
  return next;
}
