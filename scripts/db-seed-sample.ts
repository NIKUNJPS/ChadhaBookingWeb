/**
 * ⚠ SAMPLE DATA for local testing only — fictitious guests spread across rooms around today.
 *   npm run db:seed            add the sample bookings + one maintenance block
 *   npm run db:seed -- --clear remove them again (only rows marked [SAMPLE DATA])
 * Refuses to touch a real (DATABASE_URL) database unless --force is passed.
 */
import { and, eq, inArray, like } from "drizzle-orm";
import { describeTarget, usingLocalDb } from "./_env";
import { getDb, schema } from "@/lib/db/client";
import { assertRoomsFree, generateBookingReference, writeAudit } from "@/lib/booking/repository";
import { addDays, todayIST } from "@/lib/booking/validation";
import type { BookingSource, BookingStatus } from "@/types";

const TAG = "[SAMPLE DATA]";

interface Sample {
  name: string;
  rooms: number[];
  from: number;
  nights: number;
  status: BookingStatus;
  source: BookingSource;
  guests: number;
  amount?: number;
  advance?: number;
}

const SAMPLES: Sample[] = [
  { name: "Sample – Sharma family", rooms: [1], from: -2, nights: 3, status: "checked-in", source: "phone", guests: 4, amount: 1800, advance: 600 },
  { name: "Sample – Kulkarni family", rooms: [4], from: -3, nights: 3, status: "checked-in", source: "walk-in", guests: 3, amount: 1500, advance: 1500 },
  { name: "Sample – Patel family", rooms: [2], from: 0, nights: 2, status: "confirmed", source: "website", guests: 4, amount: 1200, advance: 500 },
  { name: "Sample – Iyer family", rooms: [5], from: 1, nights: 2, status: "confirmed", source: "phone", guests: 2, amount: 1200 },
  { name: "Sample – Yatri group (Indore)", rooms: [7, 8], from: 5, nights: 2, status: "confirmed", source: "phone", guests: 9, amount: 2400, advance: 1000 },
  { name: "Sample – Deshpande family", rooms: [12], from: -10, nights: 2, status: "checked-out", source: "website", guests: 4, amount: 1200, advance: 1200 },
  { name: "Sample – Bunk room group", rooms: [15], from: 3, nights: 1, status: "confirmed", source: "walk-in", guests: 7, amount: 1400 },
  { name: "Sample – Gupta family", rooms: [9], from: 1, nights: 1, status: "cancelled", source: "phone", guests: 3 },
  { name: "Sample – Web request (Joshi)", rooms: [], from: 4, nights: 2, status: "requested", source: "website", guests: 2 },
  { name: "Sample – Web request (Rao)", rooms: [], from: 1, nights: 1, status: "requested", source: "website", guests: 5 },
];

async function clear() {
  const db = await getDb();
  const ids = (await db.select({ id: schema.bookings.id }).from(schema.bookings).where(like(schema.bookings.notes, `${TAG}%`))).map((r) => r.id);
  if (ids.length) {
    await db.delete(schema.auditLog).where(and(eq(schema.auditLog.entity, "booking"), inArray(schema.auditLog.entityId, ids)));
    await db.delete(schema.bookings).where(inArray(schema.bookings.id, ids));
  }
  await db.delete(schema.roomBlocks).where(like(schema.roomBlocks.reason, `${TAG}%`));
  console.log(`Removed ${ids.length} sample bookings and sample blocks.`);
}

async function seed() {
  const db = await getDb();
  const rooms = await db.select().from(schema.rooms);
  const roomId = (n: number) => {
    const r = rooms.find((x) => x.number === n);
    if (!r) throw new Error(`Room ${n} not found`);
    return r.id;
  };
  const today = todayIST();

  const [existing] = await db.select({ id: schema.bookings.id }).from(schema.bookings).where(like(schema.bookings.notes, `${TAG}%`)).limit(1);
  if (existing) {
    console.log("Sample data is already present. Run `npm run db:seed -- --clear` first to re-create it.");
    return;
  }

  for (const s of SAMPLES) {
    const checkIn = addDays(today, s.from);
    const checkOut = addDays(checkIn, s.nights);
    const id = generateBookingReference();
    await db.transaction(async (tx) => {
      const requested = s.rooms.map((n) => ({ roomId: roomId(n), bed: 0 }));
      if (s.status !== "cancelled") await assertRoomsFree(tx, { checkIn, checkOut, rooms: requested });
      const [row] = await tx
        .insert(schema.bookings)
        .values({
          id,
          status: s.status,
          source: s.source,
          fullName: s.name,
          mobile: "9000000000",
          guests: s.guests,
          roomsRequested: Math.max(1, s.rooms.length),
          checkIn,
          checkOut,
          amount: s.amount ?? 0,
          advance: s.advance ?? 0,
          paymentMode: s.advance ? "cash" : "",
          idProofType: s.status === "requested" ? "" : "Aadhaar",
          idProofNumber: s.status === "requested" ? "" : "0000 0000 1234",
          acknowledgedTimings: true,
          notes: `${TAG} Fictitious booking for testing.`,
        })
        .returning();
      if (requested.length) await tx.insert(schema.bookingRooms).values(requested.map((r) => ({ ...r, bookingId: id })));
      await writeAudit(tx, { entity: "booking", entityId: id, action: "create", actor: "seed-script", after: row });
    });
    console.log(`  ${id}  ${s.status.padEnd(11)} ${checkIn} → ${checkOut}  rooms ${s.rooms.join(", ") || "—"}  ${s.name}`);
  }

  await db.insert(schema.roomBlocks).values({ roomId: roomId(14), startDate: addDays(today, 2), endDate: addDays(today, 5), reason: `${TAG} Painting` });
  console.log("  Room 14 blocked for maintenance (sample).");
}

async function main() {
  const args = new Set(process.argv.slice(2));
  console.log(`Target: ${describeTarget()}`);
  if (!usingLocalDb && !args.has("--force")) {
    console.error("DATABASE_URL points at a real database. Re-run with --force if you really want sample data there.");
    process.exit(1);
  }
  if (args.has("--clear")) await clear();
  else await seed();
}

main().then(
  () => process.exit(0), // the embedded local database would otherwise keep Node running
  (err: unknown) => {
    console.error(err);
    process.exit(1);
  },
);
