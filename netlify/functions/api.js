import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getDb } from "./_lib/db.js";
import { setupProblem } from "./_lib/setup.js";
import { endSession, secret, sessionUserId, startSession } from "./_lib/session.js";
import { ALL_CHAPTERS, sortChapters } from "../../shared/books.js";
import { addDays, countRead, isComplete, isDate, readingFor, streak } from "../../shared/plan.js";

export const config = { path: "/api/*" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FAILS = 10; // per email and address, in 15 minutes
const DUMMY_HASH = bcrypt.hashSync("no such account", 10);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const json = (body, status = 200, cookie) => {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (cookie) headers["Set-Cookie"] = cookie;
  return new Response(JSON.stringify(body), { status, headers });
};

const text = (value) => (typeof value === "string" ? value : "");
const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email });

async function requireUser(req, db) {
  const id = sessionUserId(req);
  const user = id && ObjectId.isValid(id) ? await db.collection("users").findOne({ _id: new ObjectId(id) }) : null;
  if (!user) throw new HttpError(401, "Please sign in.");
  return user;
}

function checkReading(date, chapter) {
  const plan = isDate(date) ? readingFor(date) : null;
  if (!plan) throw new HttpError(400, "There is no reading on that date.");
  if (chapter !== undefined && !plan.chapters.includes(chapter)) throw new HttpError(400, "That chapter isn't in the day's reading.");
  return plan;
}

const byDate = (docs, pick) => Object.fromEntries(docs.map((d) => [d.date, pick(d)]));

async function mark(db, user, chapters, done) {
  const { dated, undated } = sortChapters(chapters);
  const ops = Object.entries(dated).map(([date, list]) => ({
    updateOne: {
      filter: { userId: user._id, date },
      update: { ...(done ? { $addToSet: { chapters: { $each: list } } } : { $pull: { chapters: { $in: list } } }), $set: { updatedAt: new Date() } },
      upsert: done,
    },
  }));
  if (ops.length) await db.collection("progress").bulkWrite(ops);
  if (undated.length) {
    await db.collection("users").updateOne({ _id: user._id }, done ? { $addToSet: { extra: { $each: undated } } } : { $pull: { extra: { $in: undated } } });
  }
}

async function account(db, user) {
  // Once the plan has dates for chapters read early, move them to their days.
  const extra = user.extra || [];
  const { dated, undated } = sortChapters(extra);
  const moved = Object.values(dated).flat();
  if (moved.length) {
    await mark(db, user, moved, true);
    await db.collection("users").updateOne({ _id: user._id }, { $pull: { extra: { $in: moved } } });
  }
  const [progress, notes] = await Promise.all([
    db.collection("progress").find({ userId: user._id }).toArray(),
    db.collection("notes").find({ userId: user._id }).toArray(),
  ]);
  return {
    user: publicUser(user),
    extra: undated,
    progress: byDate(progress, (d) => d.chapters),
    notes: byDate(notes, (n) => ({ text: n.text, shared: n.shared })),
  };
}

const routes = {
  async "POST auth/register"({ db, body, url }) {
    const email = text(body.email).trim().toLowerCase();
    const name = text(body.name).trim();
    const password = text(body.password);
    if (!name || name.length > 40) throw new HttpError(400, "Enter a name of up to 40 characters.");
    if (!EMAIL.test(email) || email.length > 254) throw new HttpError(400, "Enter a valid email address.");
    if (password.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
    if (Buffer.byteLength(password) > 72) throw new HttpError(400, "Use a shorter password (72 characters at most).");
    const user = { email, name, passwordHash: await bcrypt.hash(password, 10), createdAt: new Date() };
    try {
      await db.collection("users").insertOne(user);
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, "That email already has an account. Sign in instead.");
      throw err;
    }
    return json(await account(db, user), 201, startSession(user._id, url));
  },

  async "POST auth/login"({ db, body, url, ip }) {
    const email = text(body.email).trim().toLowerCase();
    const key = `${email}|${ip}`;
    const attempts = db.collection("attempts");
    const since = new Date(Date.now() - 15 * 60 * 1000);
    if ((await attempts.countDocuments({ key, at: { $gt: since } })) >= MAX_FAILS) {
      throw new HttpError(429, "Too many tries. Wait 15 minutes and try again.");
    }
    const user = await db.collection("users").findOne({ email });
    // Always compare, so the response time doesn't reveal which emails exist.
    const ok = await bcrypt.compare(text(body.password), user?.passwordHash || DUMMY_HASH);
    if (!user || !ok) {
      await attempts.insertOne({ key, at: new Date() });
      throw new HttpError(401, "That email and password don't match.");
    }
    await attempts.deleteMany({ key });
    return json(await account(db, user), 200, startSession(user._id, url));
  },

  async "POST auth/logout"({ url }) {
    return json({ ok: true }, 200, endSession(url));
  },

  async "GET me"({ req, db }) {
    return json(await account(db, await requireUser(req, db)));
  },

  async "PUT progress"({ req, db, body }) {
    const user = await requireUser(req, db);
    const { date, chapter, done } = body;
    checkReading(date, text(chapter));
    await db.collection("progress").updateOne(
      { userId: user._id, date },
      { [done === true ? "$addToSet" : "$pull"]: { chapters: chapter }, $set: { updatedAt: new Date() } },
      { upsert: done === true },
    );
    return json({ ok: true });
  },

  // Marks chapters from the year view, whether or not the plan has a date for them.
  async "PUT chapters"({ req, db, body }) {
    const user = await requireUser(req, db);
    const { chapters } = body;
    if (!Array.isArray(chapters) || !chapters.length || !chapters.every((c) => ALL_CHAPTERS.has(c))) throw new HttpError(400, "That chapter wasn't found.");
    await mark(db, user, chapters, body.done === true);
    return json({ ok: true });
  },

  // Brings along what someone checked off before they had an account.
  async "POST progress/merge"({ req, db, body }) {
    const user = await requireUser(req, db);
    const ops = [];
    for (const [date, chapters] of Object.entries(body.progress || {})) {
      const plan = isDate(date) ? readingFor(date) : null;
      const valid = plan && Array.isArray(chapters) ? plan.chapters.filter((c) => chapters.includes(c)) : [];
      if (!valid.length) continue;
      ops.push({
        updateOne: {
          filter: { userId: user._id, date },
          update: { $addToSet: { chapters: { $each: valid } }, $set: { updatedAt: new Date() } },
          upsert: true,
        },
      });
    }
    if (ops.length) await db.collection("progress").bulkWrite(ops);
    const extra = Array.isArray(body.extra) ? [...ALL_CHAPTERS].filter((c) => body.extra.includes(c)) : [];
    if (extra.length) await mark(db, user, extra, true);
    return json(await account(db, await requireUser(req, db)));
  },

  async "PUT note"({ req, db, body }) {
    const user = await requireUser(req, db);
    checkReading(body.date);
    const note = text(body.text).trim();
    if (note.length > 2000) throw new HttpError(400, "Keep the note under 2,000 characters.");
    const filter = { userId: user._id, date: body.date };
    if (!note) await db.collection("notes").deleteOne(filter);
    else {
      await db.collection("notes").updateOne(
        filter,
        { $set: { text: note, shared: body.shared === true, updatedAt: new Date() } },
        { upsert: true },
      );
    }
    return json({ ok: true });
  },

  async "GET group"({ req, db, url }) {
    const me = await requireUser(req, db);
    const today = url.searchParams.get("date");
    if (!isDate(today)) throw new HttpError(400, "A date is needed.");
    const [users, progress, notes, cheers] = await Promise.all([
      db.collection("users").find({}, { projection: { name: 1 } }).toArray(),
      db.collection("progress").find({}).toArray(),
      db.collection("notes").find({ shared: true }).sort({ updatedAt: -1 }).limit(20).toArray(),
      db.collection("cheers").find({ date: today }).toArray(),
    ]);
    const perUser = new Map(users.map((u) => [String(u._id), {}]));
    for (const p of progress) {
      const mine = perUser.get(String(p.userId));
      if (mine) mine[p.date] = p.chapters;
    }
    const plan = readingFor(today);
    const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const names = new Map(users.map((u) => [String(u._id), u.name]));
    const myId = String(me._id);
    const members = users.map((u) => {
      const id = String(u._id);
      const mine = perUser.get(id);
      return {
        id,
        name: u.name,
        you: id === myId,
        read: countRead(mine, today),
        total: plan?.chapters.length || 0,
        done: isComplete(mine, today),
        streak: streak(mine, today),
        week: week.map((d) => {
          const day = readingFor(d);
          return day ? countRead(mine, d) / day.chapters.length : null;
        }),
        cheered: cheers.some((c) => String(c.from) === myId && String(c.to) === id),
      };
    });
    members.sort((a, b) => b.you - a.you || b.read - a.read || a.name.localeCompare(b.name));
    return json({
      members,
      cheersForMe: cheers.filter((c) => String(c.to) === myId).map((c) => names.get(String(c.from))).filter(Boolean),
      notes: notes
        .filter((n) => names.has(String(n.userId)))
        .map((n) => ({ id: String(n._id), name: names.get(String(n.userId)), date: n.date, text: n.text })),
    });
  },

  async "PUT cheer"({ req, db, body }) {
    const me = await requireUser(req, db);
    if (!isDate(body.date) || !ObjectId.isValid(text(body.to))) throw new HttpError(400, "Something was missing.");
    const filter = { from: me._id, to: new ObjectId(body.to), date: body.date };
    if (!(await db.collection("users").findOne({ _id: filter.to }))) throw new HttpError(404, "That reader wasn't found.");
    if (body.on === true) await db.collection("cheers").updateOne(filter, { $setOnInsert: filter }, { upsert: true });
    else await db.collection("cheers").deleteOne(filter);
    return json({ ok: true });
  },
};

export default async function handler(req, context = {}) {
  const url = new URL(req.url);
  const route = routes[`${req.method} ${url.pathname.replace(/^\/api\//, "").replace(/\/$/, "")}`];
  if (!route) return json({ error: "Not found" }, 404);
  try {
    let body = {};
    if (req.method !== "GET") {
      // Browsers can't send this type across sites without permission.
      if (!(req.headers.get("content-type") || "").startsWith("application/json")) throw new HttpError(415, "Send JSON.");
      try {
        body = await req.json();
      } catch {
        throw new HttpError(400, "That request couldn't be read.");
      }
      if (!body || typeof body !== "object") throw new HttpError(400, "That request couldn't be read.");
    }
    secret(); // Fail before anything is saved if sign-in can't finish.
    return await route({ req, url, body, db: await getDb(), ip: context.ip || "unknown" });
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    console.error(err);
    const problem = setupProblem(err);
    if (problem) return json({ error: `Accounts aren't ready yet. ${problem}` }, 503);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}
