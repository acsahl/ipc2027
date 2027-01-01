import { MongoClient } from "mongodb";

// Warm invocations share one connection.
let ready;

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "ipc2027");
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("progress").createIndex({ userId: 1, date: 1 }, { unique: true }),
    db.collection("notes").createIndex({ userId: 1, date: 1 }, { unique: true }),
    db.collection("notes").createIndex({ shared: 1, updatedAt: -1 }),
    db.collection("cheers").createIndex({ from: 1, to: 1, date: 1 }, { unique: true }),
    db.collection("attempts").createIndex({ at: 1 }, { expireAfterSeconds: 900 }),
    db.collection("attempts").createIndex({ key: 1 }),
  ]);
  return db;
}

export function getDb() {
  ready ??= connect().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
}
