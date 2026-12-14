import { Router } from "express";
import { z } from "zod";
import { cookieOptions, isAdmin, readSession, sessionCookie, type GoogleProfile } from "../auth.js";
import type { Deps } from "../create-app.js";
import { collections } from "../db.js";
import { HttpError } from "../errors.js";

const signIn = z.object({ credential: z.string().min(1).max(5000) });

export function authRoutes({ config, db, verifyGoogle }: Deps) {
  const router = Router();

  router.post("/google", async (req, res) => {
    const { credential } = signIn.parse(req.body);
    let profile: GoogleProfile;
    try {
      profile = await verifyGoogle(credential);
    } catch (err) {
      if (err instanceof HttpError) throw err;
      console.warn("Google sign-in rejected:", err instanceof Error ? err.message : err);
      throw new HttpError(401, "Google sign-in failed. Please try again.");
    }
    const now = new Date();
    await collections(db).users.updateOne(
      { _id: profile.id },
      { $set: { email: profile.email, name: profile.name, lastLoginAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
    res.cookie(sessionCookie.name, await sessionCookie.create(config, profile), {
      ...cookieOptions(config),
      maxAge: sessionCookie.maxAge,
    });
    res.json({ user: { name: profile.name, email: profile.email, isAdmin: isAdmin(config, profile) } });
  });

  router.post("/logout", (_req, res) => {
    res.clearCookie(sessionCookie.name, cookieOptions(config));
    res.status(204).end();
  });

  router.get("/me", async (req, res) => {
    const user = await readSession(config, req);
    res.json({ user: user && { name: user.name, email: user.email, isAdmin: isAdmin(config, user) } });
  });

  return router;
}
