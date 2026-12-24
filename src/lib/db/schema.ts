/**
 * Database schema (Postgres, via Drizzle ORM).
 *
 * Stay dates are Postgres DATE columns read as "YYYY-MM-DD" strings — never timestamps —
 * so a stay can't drift by a day between the server (UTC) and India (Asia/Kolkata).
 * A stay occupies the nights [check_in, check_out): check-out is 10:00 AM, so a room
 * checked out on a date is free for a new check-in that same date.
 *
 * Change this file, then run `npm run db:generate` to write a new SQL migration.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/** The physical rooms (1, 2, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15). Seeded by migration 0001. */
export const rooms = pgTable(
  "rooms",
  {
    id: serial("id").primaryKey(),
    number: integer("number").notNull().unique(),
    floor: text("floor").notNull().default(""),
    /** "family" | "bunk" */
    type: text("type").notNull().default("family"),
    capacity: integer("capacity").notNull().default(4),
    /** Number of bunk beds (only meaningful for type "bunk"). */
    beds: integer("beds").notNull().default(0),
    active: boolean("active").notNull().default(true),
    notes: text("notes").notNull().default(""),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("rooms_type_check", sql`${t.type} in ('family', 'bunk')`),
    check("rooms_capacity_check", sql`${t.capacity} >= 0 and ${t.beds} >= 0`),
  ],
);

export const bookings = pgTable(
  "bookings",
  {
    /** Booking reference, e.g. CDS-260925-7K3Q. */
    id: text("id").primaryKey(),
    /** requested | confirmed | checked-in | checked-out | cancelled | no-show */
    status: text("status").notNull().default("requested"),
    /** website | phone | walk-in | offline (ticked on the calendar) */
    source: text("source").notNull().default("website"),

    fullName: text("full_name").notNull(),
    mobile: text("mobile").notNull(),
    altMobile: text("alt_mobile").notNull().default(""),
    email: text("email").notNull().default(""),
    guests: integer("guests").notNull(),
    /** Rooms asked for (web requests); actual rooms live in booking_rooms. */
    roomsRequested: integer("rooms_requested").notNull().default(1),
    roomType: text("room_type").notNull().default("guest-room"),

    idProofType: text("id_proof_type").notNull().default(""),
    idProofNumber: text("id_proof_number").notNull().default(""),
    idProof2Type: text("id_proof2_type").notNull().default(""),
    idProof2Number: text("id_proof2_number").notNull().default(""),

    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),

    /** Whole rupees. */
    amount: integer("amount").notNull().default(0),
    advance: integer("advance").notNull().default(0),
    paymentMode: text("payment_mode").notNull().default(""),
    paymentProvider: text("payment_provider").notNull().default("none"),
    paymentStatus: text("payment_status").notNull().default("not-required"),

    specialRequest: text("special_request").notNull().default(""),
    acknowledgedTimings: boolean("acknowledged_timings").notNull().default(false),
    notes: text("notes").notNull().default(""),

    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("bookings_dates_check", sql`${t.checkOut} > ${t.checkIn}`),
    check(
      "bookings_status_check",
      sql`${t.status} in ('requested', 'confirmed', 'checked-in', 'checked-out', 'cancelled', 'no-show')`,
    ),
    check("bookings_source_check", sql`${t.source} in ('website', 'phone', 'walk-in', 'offline')`),
    check("bookings_money_check", sql`${t.amount} >= 0 and ${t.advance} >= 0`),
    index("bookings_check_in_idx").on(t.checkIn),
    index("bookings_check_out_idx").on(t.checkOut),
    index("bookings_status_idx").on(t.status),
  ],
);

/** Rooms assigned to a booking. bed = 0 means the whole room; 1..n is a single bunk bed. */
export const bookingRooms = pgTable(
  "booking_rooms",
  {
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id),
    bed: integer("bed").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.bookingId, t.roomId, t.bed] }), index("booking_rooms_room_idx").on(t.roomId)],
);

/** A room taken out of service (maintenance etc.) for the nights [start_date, end_date). */
export const roomBlocks = pgTable(
  "room_blocks",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }).notNull(),
    reason: text("reason").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [check("room_blocks_dates_check", sql`${t.endDate} > ${t.startDate}`), index("room_blocks_room_idx").on(t.roomId)],
);

/** Who changed what, and the values before/after. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    entity: text("entity").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    actor: text("actor").notNull(),
    before: jsonb("before"),
    after: jsonb("after"),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_entity_idx").on(t.entity, t.entityId)],
);

/** Small key/value settings, e.g. { key: "bunkPerBed", value: false }. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: updatedAt(),
});

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  topic: text("topic"),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  email: text("email").notNull().default(""),
  message: text("message").notNull(),
  createdAt: createdAt(),
});

/**
 * Stay reminders already sent (10 days, 5 days, 2 days and 24 hours before check-in).
 * One row per booking and reminder, so each reminder goes out once even after restarts.
 */
export const bookingReminders = pgTable(
  "booking_reminders",
  {
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    /** "10d" | "5d" | "2d" | "24h" */
    kind: text("kind").notNull(),
    /** Channels that accepted the message, e.g. "owner:callmebot,guest:whatsapp-cloud". */
    channels: text("channels").notNull().default(""),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.bookingId, t.kind] })],
);
