import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { SignJWT } from "jose";
import { MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/create-app.js";
import { loadConfig } from "../src/config.js";

const origin = "http://localhost:3000";
const config = loadConfig({
  MONGODB_URI: "unused",
  GOOGLE_CLIENT_ID: "test",
  SESSION_SECRET: "x".repeat(32),
  ADMIN_EMAILS: "Owner@example.com",
  CLIENT_ORIGINS: origin,
});

let mongo: MongoMemoryServer;
let client: MongoClient;
let app: ReturnType<typeof createApp>;

before(async () => {
  mongo = await MongoMemoryServer.create();
  client = await new MongoClient(mongo.getUri()).connect();
  app = createApp({
    config,
    db: client.db("test"),
    // Stands in for Google: the credential is the account name.
    verifyGoogle: async (credential) => {
      if (credential === "bad") throw new Error("bad token");
      return { id: `google-${credential}`, email: `${credential}@example.com`, name: credential };
    },
  });
});
beforeEach(() => client.db("test").dropDatabase());
after(async () => {
  await client?.close();
  await mongo?.stop();
});

async function signIn(who: string) {
  const agent = request.agent(app).set("Origin", origin);
  await agent.post("/api/auth/google").send({ credential: who }).expect(200);
  return agent;
}

/** The first day from `from` days ahead that is (or isn't) a Sunday. */
function day(from: number, sunday = false) {
  const d = new Date(Date.now() + from * 86_400_000);
  while ((d.getUTCDay() === 0) !== sunday) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

const booking = (over = {}) => ({
  method: "collection",
  name: "Thandi",
  phone: "082 123 4567",
  address: "1 Test Road, Brixton",
  service: "wash-and-fold",
  date: day(2),
  ...over,
});

test("health check reaches the database", async () => {
  await request(app).get("/api/health").expect(200, { ok: true });
});

test("sign in, read the session, sign out", async () => {
  const agent = await signIn("thandi");
  const me = await agent.get("/api/auth/me").expect(200);
  assert.deepEqual(me.body.user, { name: "thandi", email: "thandi@example.com", isAdmin: false });
  await agent.post("/api/auth/logout").expect(204);
  assert.equal((await agent.get("/api/auth/me")).body.user, null);
});

test("the session cookie is hidden from scripts", async () => {
  const res = await request(app).post("/api/auth/google").set("Origin", origin).send({ credential: "thandi" });
  assert.match(res.headers["set-cookie"]![0]!, /HttpOnly.*SameSite=Lax/);
});

test("rejects bad Google tokens and forged sessions", async () => {
  await request(app).post("/api/auth/google").set("Origin", origin).send({ credential: "bad" }).expect(401);
  const forged = await new SignJWT({ email: "owner@example.com", name: "x" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("x")
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode("y".repeat(32)));
  await request(app).get("/api/admin/bookings").set("Cookie", `session=${forged}`).expect(401);
});

test("rejects changes from other websites", async () => {
  await request(app).post("/api/auth/logout").expect(403);
  await request(app).post("/api/auth/logout").set("Origin", "https://evil.example").expect(403);
});

test("creates and lists bookings", async () => {
  const agent = await signIn("thandi");
  const { body } = await agent.post("/api/bookings").send(booking({ status: "completed", total: 1 })).expect(201);
  assert.equal(body.booking.status, "requested");
  assert.equal(body.booking.total, null);
  assert.equal(body.booking.phone, "+27821234567");
  assert.equal(body.booking.userId, undefined);
  const list = await agent.get("/api/bookings").expect(200);
  assert.equal(list.body.bookings.length, 1);
  await agent.post("/api/bookings").send(booking({ method: "dropoff", address: undefined })).expect(201);
});

test("bookings need a signed-in user", async () => {
  await request(app).get("/api/bookings").expect(401);
  await request(app).post("/api/bookings").set("Origin", origin).send(booking()).expect(401);
});

test("validates booking details", async () => {
  const agent = await signIn("thandi");
  const invalid: [string, object][] = [
    ["address", { address: undefined }],
    ["phone", { phone: "12345" }],
    ["service", { service: "dry-cleaning" }],
    ["date", { date: day(1, true) }],
    ["date", { date: "2020-01-06" }],
    ["date", { date: day(90) }],
    ["date", { date: "2026-02-31" }],
  ];
  for (const [field, over] of invalid) {
    const res = await agent.post("/api/bookings").send(booking(over)).expect(400);
    assert.ok(res.body.fields.some((f: { field: string }) => f.field === field), `${field}: ${JSON.stringify(res.body)}`);
  }
  await agent.post("/api/bookings").set("Content-Type", "application/json").send("{bad").expect(400);
});

test("customers can't see or cancel each other's bookings", async () => {
  const thandi = await signIn("thandi");
  const { body } = await thandi.post("/api/bookings").send(booking());
  const sipho = await signIn("sipho");
  await sipho.get(`/api/bookings/${body.booking.id}`).expect(404);
  await sipho.post(`/api/bookings/${body.booking.id}/cancel`).expect(404);
  await sipho.get("/api/admin/bookings").expect(403);
  await sipho.patch(`/api/admin/bookings/${body.booking.id}`).send({ total: 0 }).expect(403);
  await thandi.get(`/api/bookings/${body.booking.id}`).expect(200);
  await thandi.get("/api/bookings/nope").expect(400);
});

test("limits open bookings per customer", async () => {
  const agent = await signIn("thandi");
  for (let i = 0; i < 10; i++) await agent.post("/api/bookings").send(booking()).expect(201);
  await agent.post("/api/bookings").send(booking()).expect(429);
});

test("the owner manages bookings, and work in progress can't be cancelled", async () => {
  const thandi = await signIn("thandi");
  const first = (await thandi.post("/api/bookings").send(booking())).body.booking.id;
  const second = (await thandi.post("/api/bookings").send(booking())).body.booking.id;
  await thandi.post(`/api/bookings/${second}/cancel`).expect(200);

  const owner = await signIn("owner");
  const open = await owner.get("/api/admin/bookings").expect(200);
  assert.deepEqual(open.body.bookings.map((b: { id: string }) => b.id), [first]);
  assert.equal((await owner.get("/api/admin/bookings?status=cancelled")).body.bookings.length, 1);

  const url = `/api/admin/bookings/${first}`;
  const updated = await owner.patch(url).send({ status: "in_progress", total: 169.99 }).expect(200);
  assert.equal(updated.body.booking.total, 169.99);
  await owner.patch(url).send({ status: "lost" }).expect(400);
  await owner.patch(url).send({}).expect(400);
  await owner.patch(url).send({ userId: "x" }).expect(400);
  await thandi.post(`/api/bookings/${first}/cancel`).expect(409);
});
