import { parseCookie } from "cookie";
import type { CookieOptions, Request, RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import type { Config } from "./config.js";
import type { User } from "./db.js";
import { HttpError } from "./errors.js";

export type GoogleProfile = { id: string; email: string; name: string };
export type VerifyGoogle = (credential: string) => Promise<GoogleProfile>;
export type SessionUser = Pick<User, "email" | "name"> & { id: string };

const SESSION_DAYS = 7;
const COOKIE = "session";

/** Checks the ID token that "Sign in with Google" hands to the website. */
export function googleVerifier(clientId: string): VerifyGoogle {
  const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
  return async (credential) => {
    const { payload } = await jwtVerify(credential, keys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "exp"],
    });
    // Admin access depends on the email, so it has to be one Google has verified.
    if (typeof payload.email !== "string" || payload.email_verified !== true) {
      throw new HttpError(401, "Your Google email address isn't verified.");
    }
    const name = typeof payload.name === "string" ? payload.name : payload.email;
    return { id: payload.sub!, email: payload.email, name };
  };
}

export const isAdmin = (config: Config, user: SessionUser) => config.adminEmails.has(user.email.toLowerCase());

export function cookieOptions(config: Config): CookieOptions {
  return { httpOnly: true, secure: config.secureCookies, sameSite: "lax", path: "/" };
}

export const sessionCookie = {
  name: COOKIE,
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  create: (config: Config, user: SessionUser) =>
    new SignJWT({ email: user.email, name: user.name })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime(`${SESSION_DAYS}d`)
      .sign(config.sessionSecret),
};

export async function readSession(config: Config, req: Request): Promise<SessionUser | null> {
  const token = parseCookie(req.headers.cookie ?? "")[COOKIE];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, config.sessionSecret, { algorithms: ["HS256"] });
    return { id: payload.sub!, email: payload.email as string, name: payload.name as string };
  } catch {
    return null;
  }
}

/** Puts the signed-in user on res.locals.user, or answers 401. */
export const requireUser = (config: Config): RequestHandler => async (req, res, next) => {
  const user = await readSession(config, req);
  if (!user) throw new HttpError(401, "Please sign in first.");
  res.locals.user = user;
  next();
};

/** Use after requireUser. Removing an email from ADMIN_EMAILS takes effect on the next deploy. */
export const requireAdmin = (config: Config): RequestHandler => (_req, res, next) => {
  if (!isAdmin(config, res.locals.user)) throw new HttpError(403, "This is for the shop only.");
  next();
};

/** Stops other websites from making changes using a visitor's session. */
export const requireKnownOrigin = (config: Config): RequestHandler => (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (!config.clientOrigins.has(req.headers.origin ?? "")) {
    throw new HttpError(403, "Requests from this website aren't allowed.");
  }
  next();
};
