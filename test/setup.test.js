import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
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
