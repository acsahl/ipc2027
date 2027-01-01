import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Runs the Netlify function inside `npm run dev`, so nothing else is needed locally.
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith("/api/")) return next();
        try {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const { default: handler } = await import("./netlify/functions/api.js");
          const out = await handler(
            new Request(`http://${req.headers.host}${req.url}`, {
              method: req.method,
              headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(":")),
              body: chunks.length ? Buffer.concat(chunks) : undefined,
            }),
            { ip: req.socket.remoteAddress },
          );
          res.statusCode = out.status;
          out.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await out.text());
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ""), ...process.env });
  return { plugins: [react(), localApi()] };
});
