import express from "express";
import helmet from "helmet";
import type { Db } from "mongodb";
import { requireKnownOrigin, type VerifyGoogle } from "./auth.js";
import type { Config } from "./config.js";
import { errorHandler } from "./errors.js";
import { adminRoutes } from "./routes/admin.js";
import { authRoutes } from "./routes/auth.js";
import { bookingRoutes } from "./routes/bookings.js";

export type Deps = { config: Config; db: Db; verifyGoogle: VerifyGoogle };

export function createApp(deps: Deps) {
  const app = express();
  app.use(helmet());
  app.use((_req, res, next) => {
    // Responses are personal, so no shared cache may keep them.
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(requireKnownOrigin(deps.config));
  app.use(express.json({ limit: "20kb" }));

  app.get("/api/health", async (_req, res) => {
    await deps.db.command({ ping: 1 });
    res.json({ ok: true });
  });
  app.use("/api/auth", authRoutes(deps));
  app.use("/api/bookings", bookingRoutes(deps));
  app.use("/api/admin", adminRoutes(deps));

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found." });
  });
  app.use(errorHandler);
  return app;
}
