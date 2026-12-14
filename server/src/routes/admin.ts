import { Router } from "express";
import { requireAdmin, requireUser } from "../auth.js";
import type { Deps } from "../create-app.js";
import { activeStatuses, collections } from "../db.js";
import { HttpError } from "../errors.js";
import { adminQuery, bookingId, bookingUpdate } from "../schemas.js";
import { present } from "./bookings.js";

const PAGE_SIZE = 50;

/** For the shop: every customer's bookings. */
export function adminRoutes({ config, db }: Deps) {
  const { bookings } = collections(db);
  const router = Router();
  router.use(requireUser(config), requireAdmin(config));

  // Open bookings, soonest first, unless a status is asked for.
  router.get("/bookings", async (req, res) => {
    const { status, page } = adminQuery.parse(req.query);
    const found = await bookings
      .find({ status: status ?? { $in: activeStatuses } })
      .sort({ date: 1, _id: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE + 1)
      .toArray();
    res.json({ bookings: found.slice(0, PAGE_SIZE).map(present), page, hasMore: found.length > PAGE_SIZE });
  });

  router.patch("/bookings/:id", async (req, res) => {
    const _id = bookingId.parse(req.params.id);
    const update = bookingUpdate.parse(req.body);
    const booking = await bookings.findOneAndUpdate(
      { _id },
      { $set: { ...update, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    if (!booking) throw new HttpError(404, "Booking not found.");
    res.json({ booking: present(booking) });
  });

  return router;
}
