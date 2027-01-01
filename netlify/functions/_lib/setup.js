// Turns a setup mistake into a next step. Never includes the error's own text,
// which can contain the connection string.
export function setupProblem(err) {
  const message = String(err?.message || "");
  if (message.startsWith("MONGODB_URI is not set")) return "MONGODB_URI is missing in Netlify.";
  if (message.startsWith("JWT_SECRET")) return "JWT_SECRET in Netlify is missing or too short.";
  if (err?.code === 18 || err?.code === 8000 || /bad auth|authentication failed/i.test(message)) {
    return "MongoDB didn't accept the username or password in MONGODB_URI.";
  }
  if (err?.name === "MongoServerSelectionError" || err?.name === "MongoNetworkError") {
    return "MongoDB can't be reached. Check Network Access in Atlas.";
  }
  if (err?.name === "MongoParseError" || err?.name === "MongoAPIError" || err?.code === "ERR_INVALID_URL" || err?.name === "URIError" || /^query(Srv|Txt) /.test(message)) {
    return "The MONGODB_URI in Netlify isn't a valid connection string.";
  }
  return null;
}
