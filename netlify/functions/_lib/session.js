import jwt from "jsonwebtoken";

const COOKIE = "ipc_session";
const DAYS = 60;

export function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  return s;
}

// HttpOnly keeps the session out of reach of page scripts; Lax keeps other
// sites from using it.
function cookie(value, maxAge, url) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export const startSession = (userId, url) =>
  cookie(jwt.sign({ sub: String(userId) }, secret(), { algorithm: "HS256", expiresIn: `${DAYS}d` }), DAYS * 86400, url);

export const endSession = (url) => cookie("", 0, url);

export function sessionUserId(req) {
  const match = (req.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!match) return null;
  const key = secret();
  try {
    return jwt.verify(match[1], key, { algorithms: ["HS256"] }).sub;
  } catch {
    return null;
  }
}
