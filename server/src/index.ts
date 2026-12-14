import { MongoClient } from "mongodb";
// Vercel looks for an express import in the file it uses as the entry point.
import "express";
import { createApp } from "./create-app.js";
import { googleVerifier } from "./auth.js";
import { loadConfig } from "./config.js";
import { ensureIndexes } from "./db.js";

const config = loadConfig();
// Connects on first use and is reused by later requests to the same instance.
const client = new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
const db = client.db(config.mongoDb);

ensureIndexes(db).catch((err) => console.error("Could not create indexes:", err));

export default createApp({ config, db, verifyGoogle: googleVerifier(config.googleClientId) });
