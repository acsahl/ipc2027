import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BOOKS, bookState, withBook } from "../shared/books.js";
import { MONTHS } from "../shared/plan-data.js";
import { DAYS as GENESIS } from "../src/scenes/genesis-days.js";
import { PLAN_DATES, YEAR, bookDays, countRead, dayOfYear, expand, isComplete, isDate, missedDays, readingFor, splitChapter, streak } from "../shared/plan.js";

const bible = (book) => {
  const file = new URL(`../public/bible/${book.replaceAll(" ", "-")}.json`, import.meta.url);
  assert.ok(existsSync(file), `${book} has text`);
  return JSON.parse(readFileSync(file));
};

for (const [month, { days }] of Object.entries(MONTHS)) {
  test(`month ${month} has every day and skips no chapter`, () => {
    assert.equal(days.length, new Date(Date.UTC(YEAR, Number(month), 0)).getUTCDate());
    const chapters = days.flatMap(expand).map(splitChapter);
    chapters.forEach((c, i) => {
      const prev = chapters[i - 1];
      if (!prev) return assert.equal(c.number, 1);
      if (prev.book === c.book) return assert.equal(c.number, prev.number + 1, `${c.book} ${c.number}`);
      assert.equal(prev.number, bible(prev.book).length, `${prev.book} is finished`);
      assert.equal(c.number, 1);
    });
    const last = chapters.at(-1);
    assert.equal(last.number, bible(last.book).length, `${last.book} is finished`);
  });
}

test("expands readings that cross into another book", () => {
  assert.deepEqual(readingFor("2027-01-17").chapters, ["Genesis 49", "Genesis 50", "Exodus 1"]);
  assert.deepEqual(splitChapter("1 Samuel 3"), { book: "1 Samuel", number: 3 });
});

test("dates", () => {
  assert.equal(dayOfYear("2027-01-01"), 1);
  assert.equal(dayOfYear("2027-12-31"), 365);
  assert.ok(isDate("2027-02-28"));
  assert.ok(!isDate("2027-02-30"));
  assert.ok(!isDate({ $gt: "" }));
});

test("streaks ignore an unfinished today and days without a reading", () => {
  const p = Object.fromEntries(PLAN_DATES.slice(0, 32).map((d) => [d, readingFor(d).chapters]));
  assert.equal(streak(p, "2027-01-04"), 4);
  assert.equal(streak(p, "2027-03-02"), 32);
  p["2027-01-04"] = ["Genesis 10"];
  assert.equal(streak(p, "2027-01-04"), 3);
  assert.equal(streak(p, "2027-01-05"), 1);
  assert.equal(countRead(p, "2027-01-04"), 1);
  assert.ok(!isComplete(p, "2027-01-04"));
  assert.deepEqual(missedDays(p, "2027-01-06"), ["2027-01-04"]);
});

test("the Genesis picture has a piece for each day that reads Genesis", () => {
  const days = bookDays("Genesis");
  assert.deepEqual(GENESIS.map((d) => expand(d.ref.replace("–", "-"))), days.map((d) => d.chapters));
  assert.deepEqual(days.at(-1), { date: "2027-01-17", chapters: ["Genesis 49", "Genesis 50"] });
});

test("the year has all 66 books with the right number of chapters", () => {
  assert.equal(Object.keys(BOOKS).length, 66);
  for (const [book, n] of Object.entries(BOOKS)) assert.equal(bible(book).length, n, book);
});

test("checking off a book leaves the other books alone", () => {
  const before = { "2027-01-17": ["Exodus 1", "Genesis 50"] };
  const all = bookDays("Genesis").flatMap((d) => d.chapters);
  const after = withBook(before, "Genesis", all);
  assert.ok(bookState("Genesis", after, []).done);
  assert.equal(bookState("Exodus", after, []).read, 1);
  assert.deepEqual(withBook(after, "Genesis", []), { "2027-01-17": ["Exodus 1"] });
  assert.ok(bookState("Jude", {}, ["Jude"]).done);
});
