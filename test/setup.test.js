import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanUri, describeUri } from "../netlify/functions/_lib/setup.js";
import handler from "../netlify/functions/api.js";

const names = ["MONGODB_URI", "JWT_SECRET"];
const before = names.map((n) => process.env[n]);
afterEach(() => names.forEach((n, i) => (before[i] === undefined ? delete process.env[n] : (process.env[n] = before[i]))));

async function login(uri, secret = "x".repeat(32)) {
  delete process.env.MONGODB_URI;
  delete process.env.JWT_SECRET;
  if (uri) process.env.MONGODB_URI = uri;
  if (secret) process.env.JWT_SECRET = secret;
  const res = await handler(new Request("https://example.test/api/auth/login", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "a@example.test", password: "x" }),
  }));
  assert.equal(res.status, 503);
  return (await res.json()).error;
}

test("setup mistakes say what to fix without leaking the connection string", async () => {
  assert.match(await login(null), /MONGODB_URI is missing/);
  assert.match(await login("mongodb://127.0.0.1:1", null), /JWT_SECRET/);
  assert.match(await login("mongodb://127.0.0.1:1/?serverSelectionTimeoutMS=200"), /can't be reached/);
  for (const uri of ["cluster0.example.net", "mongodb+srv://u:p@ss/word@c.example.net/", "mongodb+srv://u:<hunter2>@c.invalid/"]) {
    const error = await login(uri);
    assert.match(error, /isn't a valid connection string/);
    assert.ok(!/hunter2|p@ss/.test(error));
  }
});

test("common paste mistakes are forgiven, and the placeholder is named", async () => {
  const good = "mongodb+srv://u:pw1@c.example.net/";
  for (const raw of [good, ` ${good}\n`, `"${good}"`, `MONGODB_URI=${good}`, "mongodb+srv://u:<pw1>@c.example.net/"]) assert.equal(cleanUri(raw), good);
  assert.match(await login("mongodb+srv://u:<db_password>@c.example.net/"), /still says db_password/);
  assert.ok(!describeUri(good).includes("pw1"));
});
