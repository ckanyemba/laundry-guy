import { z } from "zod";

const list = z.string().transform((value) => value.split(",").map((s) => s.trim()).filter(Boolean));

const schema = z.object({
  MONGODB_URI: z.string().min(1),
  MONGODB_DB: z.string().min(1).default("laundry-guy"),
  GOOGLE_CLIENT_ID: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  ADMIN_EMAILS: list.default([]),
  CLIENT_ORIGINS: list.pipe(z.array(z.url()).min(1)),
  NODE_ENV: z.string().optional(),
});

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    // Names the variables without printing their values.
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  const e = result.data;
  return {
    mongoUri: e.MONGODB_URI,
    mongoDb: e.MONGODB_DB,
    googleClientId: e.GOOGLE_CLIENT_ID,
    sessionSecret: new TextEncoder().encode(e.SESSION_SECRET),
    adminEmails: new Set(e.ADMIN_EMAILS.map((email) => email.toLowerCase())),
    clientOrigins: new Set(e.CLIENT_ORIGINS.map((url) => new URL(url).origin)),
    secureCookies: e.NODE_ENV === "production",
  };
}

export type Config = ReturnType<typeof loadConfig>;
