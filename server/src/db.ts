import type { Db, ObjectId } from "mongodb";

export type User = {
  /** Google's permanent account ID. Emails can change, this can't. */
  _id: string;
  email: string;
  name: string;
  createdAt: Date;
  lastLoginAt: Date;
};

export const services = ["wash-and-fold", "wash-and-iron", "bedding", "sneakers"] as const;
export const statuses = ["requested", "confirmed", "in_progress", "ready", "completed", "cancelled"] as const;
export type Status = (typeof statuses)[number];
export const activeStatuses: Status[] = ["requested", "confirmed", "in_progress", "ready"];

export type Booking = {
  _id: ObjectId;
  userId: string;
  method: "collection" | "dropoff";
  name: string;
  phone: string;
  address: string | null;
  service: (typeof services)[number];
  /** Calendar day in Johannesburg, as YYYY-MM-DD. */
  date: string;
  notes: string;
  status: Status;
  /** Rand. Set by the shop once the laundry has been weighed or counted. */
  total: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export const collections = (db: Db) => ({
  users: db.collection<User>("users"),
  bookings: db.collection<Booking>("bookings"),
});

export async function ensureIndexes(db: Db) {
  await collections(db).bookings.createIndexes([
    { key: { userId: 1, createdAt: -1 } },
    { key: { status: 1, date: 1 } },
  ]);
}
