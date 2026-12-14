import { ObjectId } from "mongodb";
import { z } from "zod";
import { services, statuses } from "./db.js";

const MAX_DAYS_AHEAD = 60;

const johannesburgDay = (daysFromNow = 0) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

const date = z.iso
  .date("Choose a valid date.")
  .refine((d) => d >= johannesburgDay(), "Choose today or a later date.")
  .refine((d) => d <= johannesburgDay(MAX_DAYS_AHEAD), `Choose a date within ${MAX_DAYS_AHEAD} days.`)
  .refine((d) => new Date(`${d}T00:00:00Z`).getUTCDay() !== 0, "We're closed on Sundays.");

/** Accepts 082 123 4567 or +27 82 123 4567 and stores +27821234567. */
const phone = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, "").replace(/^0(?=\d{9}$)/, "+27"))
  .pipe(z.string().regex(/^\+27[1-9]\d{8}$/, "Enter a South African phone number."));

const details = {
  name: z.string().trim().min(1, "Enter your name.").max(100),
  phone,
  service: z.enum(services),
  date,
  notes: z.string().trim().max(1000).default(""),
};

export const newBooking = z.discriminatedUnion("method", [
  z.object({
    ...details,
    method: z.literal("collection"),
    address: z.string().trim().min(5, "Enter the collection address.").max(300),
  }),
  z.object({ ...details, method: z.literal("dropoff") }),
]);

export const bookingUpdate = z
  .strictObject({
    status: z.enum(statuses).optional(),
    total: z.number().min(0).max(100_000).multipleOf(0.01).nullable().optional(),
  })
  .refine((update) => Object.keys(update).length > 0, "Send a status or a total.");

export const bookingId = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, "That booking number isn't valid.")
  .transform((id) => new ObjectId(id));

export const adminQuery = z.object({
  status: z.enum(statuses).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
