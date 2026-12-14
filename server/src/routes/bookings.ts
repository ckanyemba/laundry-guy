import { Router } from "express";
import { ObjectId } from "mongodb";
import { requireUser, type SessionUser } from "../auth.js";
import type { Deps } from "../create-app.js";
import { activeStatuses, collections, type Booking } from "../db.js";
import { HttpError } from "../errors.js";
import { bookingId, newBooking } from "../schemas.js";

const MAX_ACTIVE = 10;

export const present = ({ _id, userId: _userId, ...booking }: Booking) => ({ id: _id.toHexString(), ...booking });

/** A customer's own bookings. Every query filters on userId. */
export function bookingRoutes({ config, db }: Deps) {
  const { bookings } = collections(db);
  const router = Router();
  router.use(requireUser(config));

  router.post("/", async (req, res) => {
    const user: SessionUser = res.locals.user;
    const input = newBooking.parse(req.body);
    const active = await bookings.countDocuments({ userId: user.id, status: { $in: activeStatuses } });
    if (active >= MAX_ACTIVE) {
      throw new HttpError(429, "You have too many open bookings. Please contact the shop.");
    }
    const now = new Date();
    const booking: Booking = {
      _id: new ObjectId(),
      userId: user.id,
      address: null,
      ...input,
      status: "requested",
      total: null,
      createdAt: now,
      updatedAt: now,
    };
    await bookings.insertOne(booking);
    res.status(201).json({ booking: present(booking) });
  });

  router.get("/", async (_req, res) => {
    const user: SessionUser = res.locals.user;
    const found = await bookings.find({ userId: user.id }).sort({ createdAt: -1 }).limit(50).toArray();
    res.json({ bookings: found.map(present) });
  });

  router.get("/:id", async (req, res) => {
    const user: SessionUser = res.locals.user;
    const booking = await bookings.findOne({ _id: bookingId.parse(req.params.id), userId: user.id });
    if (!booking) throw new HttpError(404, "Booking not found.");
    res.json({ booking: present(booking) });
  });

  router.post("/:id/cancel", async (req, res) => {
    const user: SessionUser = res.locals.user;
    const mine = { _id: bookingId.parse(req.params.id), userId: user.id };
    const booking = await bookings.findOneAndUpdate(
      { ...mine, status: { $in: ["requested", "confirmed"] } },
      { $set: { status: "cancelled", updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    if (booking) {
      res.json({ booking: present(booking) });
      return;
    }
    if (await bookings.findOne(mine)) {
      throw new HttpError(409, "This booking can no longer be cancelled online. Please contact the shop.");
    }
    throw new HttpError(404, "Booking not found.");
  });

  return router;
}
