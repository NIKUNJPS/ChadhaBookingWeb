/**
 * One-time import of bookings & messages saved by the old JSON store (.data/*.json).
 *   npm run db:import -- [path/to/folder]      (default: .data)
 * Idempotent: records whose reference already exists are skipped. Old "pending" requests
 * become "requested". A room assignment is kept only if that room is free for those dates.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describeTarget } from "./_env";
import { getDb, schema } from "@/lib/db/client";
import { assertRoomsFree, BookingConflictError, writeAudit } from "@/lib/booking/repository";
import { BOOKING_STATUSES, type BookingStatus } from "@/types";

interface LegacyBooking {
  id: string;
  status: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  roomType?: string;
  fullName: string;
  mobile: string;
  email?: string;
  specialRequest?: string;
  acknowledgedTimings?: boolean;
  assignedRoom?: string;
  createdAt: string;
  updatedAt?: string;
  payment?: { provider?: string; status?: string };
}

interface LegacyMessage {
  id: string;
  topic?: string;
  name: string;
  mobile: string;
  email?: string;
  message: string;
  createdAt: string;
}

async function readJson<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T[];
  } catch {
    console.log(`  (no ${path.basename(file)} found)`);
    return [];
  }
}

const toStatus = (s: string): BookingStatus =>
  s === "pending" ? "requested" : (BOOKING_STATUSES as readonly string[]).includes(s) ? (s as BookingStatus) : "requested";

async function main() {
  const dir = path.resolve(process.argv[2] ?? ".data");
  console.log(`Importing from ${dir} into ${describeTarget()} …`);
  const db = await getDb();
  const rooms = await db.select().from(schema.rooms);

  let added = 0;
  let skipped = 0;
  for (const b of await readJson<LegacyBooking>(path.join(dir, "bookings.json"))) {
    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(schema.bookings)
        .values({
          id: b.id,
          status: toStatus(b.status),
          source: "website",
          fullName: b.fullName,
          mobile: b.mobile,
          email: b.email ?? "",
          guests: b.guests,
          roomsRequested: b.rooms,
          roomType: b.roomType ?? "guest-room",
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          specialRequest: b.specialRequest ?? "",
          acknowledgedTimings: b.acknowledgedTimings ?? false,
          paymentProvider: b.payment?.provider ?? "none",
          paymentStatus: b.payment?.status ?? "not-required",
          createdAt: new Date(b.createdAt),
          updatedAt: new Date(b.updatedAt ?? b.createdAt),
        })
        .onConflictDoNothing()
        .returning();
      if (!row) return false;

      const number = Number.parseInt((b.assignedRoom ?? "").replace(/\D+/g, ""), 10);
      const room = rooms.find((r) => r.number === number);
      if (room) {
        try {
          await assertRoomsFree(tx, { checkIn: row.checkIn, checkOut: row.checkOut, rooms: [{ roomId: room.id, bed: 0 }], excludeBookingId: row.id });
          await tx.insert(schema.bookingRooms).values({ bookingId: row.id, roomId: room.id, bed: 0 });
        } catch (err) {
          if (!(err instanceof BookingConflictError)) throw err;
          console.warn(`  ${row.id}: room not kept — ${err.message}`);
        }
      }
      await writeAudit(tx, { entity: "booking", entityId: row.id, action: "import", actor: "import-script", after: b });
      return true;
    });
    if (created) added++;
    else skipped++;
  }
  console.log(`  bookings: ${added} imported, ${skipped} already present`);

  let msgs = 0;
  for (const m of await readJson<LegacyMessage>(path.join(dir, "messages.json"))) {
    const rows = await db
      .insert(schema.messages)
      .values({ id: m.id, topic: m.topic ?? null, name: m.name, mobile: m.mobile, email: m.email ?? "", message: m.message, createdAt: new Date(m.createdAt) })
      .onConflictDoNothing()
      .returning({ id: schema.messages.id });
    msgs += rows.length;
  }
  console.log(`  messages: ${msgs} imported`);
}

main().then(
  () => process.exit(0), // the embedded local database would otherwise keep Node running
  (err: unknown) => {
    console.error(err);
    process.exit(1);
  },
);
