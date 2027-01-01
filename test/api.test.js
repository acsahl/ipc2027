// Runs against a throwaway database:
//   MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_TEST_URI;
const skip = uri ? false : "set MONGODB_TEST_URI to run";
const dbName = `ipc2027_test_${process.pid}`;
let handler, client;

async function call(method, path, { body, cookie, type = "application/json" } = {}) {
  const res = await handler(
    new Request(`https://example.test/api/${path}`, {
      method,
      headers: { ...(body ? { "content-type": type } : {}), ...(cookie ? { cookie } : {}) },
      body: body && JSON.stringify(body),
    }),
    { ip: "test" },
  );
  const set = res.headers.get("set-cookie");
  return { status: res.status, data: await res.json(), set, cookie: set?.split(";")[0] };
}
const join = (name) => call("POST", "auth/register", { body: { name, email: `${name}@example.test`, password: "test-pass-1" } });

before(async () => {
  if (!uri) return;
  Object.assign(process.env, { MONGODB_URI: uri, MONGODB_DB: dbName, JWT_SECRET: "test-only-secret-test-only-secret-1234" });
  client = await new MongoClient(uri).connect();
  ({ default: handler } = await import("../netlify/functions/api.js"));
});
after(async () => {
  if (!uri) return;
  await client.db(dbName).dropDatabase();
  await client.close();
  setTimeout(() => process.exit(), 50);
});

test("register, sign in and sign out", { skip }, async () => {
  const made = await call("POST", "auth/register", { body: { name: "Ann", email: " Ann@Example.test ", password: "test-pass-1" } });
  assert.equal(made.status, 201);
  assert.match(made.set, /HttpOnly; SameSite=Lax; Max-Age=\d+; Secure/);
  assert.ok(!JSON.stringify(made.data).includes("passwordHash"));
  const stored = await client.db(dbName).collection("users").findOne({ email: "ann@example.test" });
  assert.match(stored.passwordHash, /^\$2/);

  assert.equal((await call("GET", "me", { cookie: made.cookie })).data.user.name, "Ann");
  assert.equal((await call("GET", "me")).status, 401);
  assert.equal((await call("GET", "me", { cookie: `${made.cookie}x` })).status, 401);

  assert.equal((await call("POST", "auth/register", { body: { name: "B", email: "ann@example.test", password: "test-pass-1" } })).status, 409);
  assert.equal((await call("POST", "auth/register", { body: { name: "B", email: "b@example.test", password: "short" } })).status, 400);
  assert.equal((await call("POST", "auth/login", { body: { email: "ann@example.test", password: "test-pass-1" } })).status, 200);
  assert.equal((await call("POST", "auth/login", { body: { email: { $gt: "" }, password: { $gt: "" } } })).status, 401);
  assert.match((await call("POST", "auth/logout", { body: {} })).set, /Max-Age=0/);
  assert.equal((await call("POST", "auth/logout", { body: {}, type: "text/plain" })).status, 415);
});

test("repeated wrong passwords are blocked", { skip }, async () => {
  await join("guess");
  const body = { email: "guess@example.test", password: "wrong" };
  for (let i = 0; i < 10; i++) assert.equal((await call("POST", "auth/login", { body })).status, 401);
  assert.equal((await call("POST", "auth/login", { body: { ...body, password: "test-pass-1" } })).status, 429);
});

test("progress saves, merges and rejects bad input", { skip }, async () => {
  const { cookie } = await join("prog");
  const put = (body) => call("PUT", "progress", { cookie, body });
  const d = "2027-01-01";
  assert.equal((await put({ date: d, chapter: "Genesis 1", done: true })).status, 200);
  await put({ date: d, chapter: "Genesis 1", done: true });
  assert.equal((await put({ date: d, chapter: "Genesis 9", done: true })).status, 400);
  assert.equal((await put({ date: "2027-02-01", chapter: "Genesis 1", done: true })).status, 400);
  assert.equal((await put({ date: "2027-01-02", chapter: "Genesis 4", done: false })).status, 200);
  const merged = await call("POST", "progress/merge", { cookie, body: { progress: { [d]: ["Genesis 2", "Nope 1"], x: ["y"], "2027-01-03": "bad" } } });
  assert.deepEqual(merged.data.progress, { [d]: ["Genesis 1", "Genesis 2"] });
  await put({ date: d, chapter: "Genesis 1", done: false });
  assert.deepEqual((await call("GET", "me", { cookie })).data.progress[d], ["Genesis 2"]);
  assert.equal((await call("PUT", "progress", { body: { date: d, chapter: "Genesis 1", done: true } })).status, 401);
});

test("books are checked off, undone and merged", { skip }, async () => {
  const { cookie } = await join("books");
  const put = (body) => call("PUT", "book", { cookie, body });
  const mine = async () => (await call("GET", "me", { cookie })).data;
  const all = Array.from({ length: 50 }, (_, i) => `Genesis ${i + 1}`);
  await call("PUT", "progress", { cookie, body: { date: "2027-01-17", chapter: "Exodus 1", done: true } });
  await call("PUT", "progress", { cookie, body: { date: "2027-01-01", chapter: "Genesis 2", done: true } });
  assert.equal((await put({ book: "Genesis", chapters: all, checked: false })).status, 200);
  let p = (await mine()).progress;
  assert.equal(Object.values(p).flat().length, 51);
  await put({ book: "Genesis", chapters: ["Genesis 2"], checked: false });
  p = (await mine()).progress;
  assert.deepEqual(Object.values(p).flat().sort(), ["Exodus 1", "Genesis 2"]);

  await put({ book: "Jude", chapters: [], checked: true });
  assert.deepEqual((await mine()).books, ["Jude"]);
  const merged = await call("POST", "progress/merge", { cookie, body: { books: ["Titus", "Jude", "Nope"] } });
  assert.deepEqual(merged.data.books.sort(), ["Jude", "Titus"]);
  await put({ book: "Jude", chapters: [], checked: false });
  assert.deepEqual((await mine()).books, ["Titus"]);
  assert.equal((await put({ book: "constructor", chapters: [], checked: true })).status, 400);
  assert.equal((await put({ book: "Jude", checked: true })).status, 400);
  assert.equal((await call("PUT", "book", { body: { book: "Jude", chapters: [], checked: true } })).status, 401);
});

test("the group is for members, and private notes stay private", { skip }, async () => {
  const a = await join("kay");
  const b = await join("lee");
  const date = "2027-01-01";
  for (const chapter of ["Genesis 1", "Genesis 2", "Genesis 3"]) await call("PUT", "progress", { cookie: a.cookie, body: { date, chapter, done: true } });
  await call("PUT", "note", { cookie: a.cookie, body: { date, text: "private thought", shared: false } });
  await call("PUT", "note", { cookie: b.cookie, body: { date, text: "shared thought", shared: true } });
  await call("PUT", "cheer", { cookie: b.cookie, body: { to: a.data.user.id, date, on: true } });

  assert.equal((await call("GET", `group?date=${date}`)).status, 401);
  const seen = (await call("GET", `group?date=${date}`, { cookie: a.cookie })).data;
  const raw = JSON.stringify(seen);
  assert.ok(raw.includes("shared thought") && !raw.includes("private thought") && !raw.includes("@example.test"));
  const kay = seen.members.find((m) => m.name === "kay");
  assert.ok(kay.you && kay.done && kay.streak === 1);
  assert.deepEqual(seen.cheersForMe, ["lee"]);

  await call("PUT", "note", { cookie: b.cookie, body: { date, text: "", shared: true } });
  assert.deepEqual((await call("GET", `group?date=${date}`, { cookie: a.cookie })).data.notes, []);
});
