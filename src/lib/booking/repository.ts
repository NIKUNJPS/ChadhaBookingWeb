/**
 * Postgres implementation of the booking, room and message repositories.
 *
 * Kept free of `server-only` so the db scripts can reuse it; the app imports it through
 * `store.ts`. Every write that touches room assignments runs inside a transaction that
 * locks the affected room rows first (`SELECT … FOR UPDATE`), so two admins/devices can't
 * double-book the same room at the same moment.
 */
import { randomInt } from "node:crypto";
import { and, asc, desc, eq, gt, inArray, lt, ne } from "drizzle-orm";
import {
  ACTIVE_BOOKING_STATUSES,
  type AssignedRoom,
  type Booking,
  type BookingRequestInput,
  type BookingSource,
  type BookingStatus,
  type ContactMessage,
  type Room,
  type RoomRequest,
} from "@/types";
import { getDb, schema, type Db, type Tx } from "@/lib/db/client";

const { bookings: B, bookingRooms: BR, rooms: R, roomBlocks: RB, auditLog, messages: M } = schema;

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I confusion

/** Human-friendly reference, e.g. CDS-260925-7K3Q (CDS = Chadha Dharamshala). */
export function generateBookingReference(date = new Date()): string {
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date); // YYYY-MM-DD
  const ymd = ist.slice(2).replace(/-/g, "");
  let tail = "";
  for (let i = 0; i < 4; i++) tail += ALPHABET[randomInt(ALPHABET.length)];
  return `CDS-${ymd}-${tail}`;
}

/* ------------------------------------------------------------------ */
/* Double-booking protection                                           */
/* ------------------------------------------------------------------ */

/** Thrown when a room is already taken (or blocked) for some of the requested nights. */
export class BookingConflictError extends Error {
  override name = "BookingConflictError";
}

export type { RoomRequest };

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * Locks the requested rooms and throws `BookingConflictError` if any of them is booked or
 * blocked for a night in [checkIn, checkOut). Must be called inside a transaction.
 */
export async function assertRoomsFree(
  tx: Tx,
  p: { checkIn: string; checkOut: string; rooms: RoomRequest[]; excludeBookingId?: string; includeBlocks?: boolean },
): Promise<void> {
  if (p.rooms.length === 0) return;
  const ids = [...new Set(p.rooms.map((r) => r.roomId))];

  // Lock in a fixed order so concurrent transactions can't deadlock.
  const locked = await tx.select().from(R).where(inArray(R.id, ids)).orderBy(asc(R.id)).for("update");
  const byId = new Map(locked.map((r) => [r.id, r]));
  for (const req of p.rooms) {
    const room = byId.get(req.roomId);
    if (!room) throw new BookingConflictError("One of the selected rooms no longer exists.");
    if (!room.active) throw new BookingConflictError(`Room ${room.number} is marked inactive.`);
    if (req.bed > 0 && (room.type !== "bunk" || req.bed > room.beds))
      throw new BookingConflictError(`Room ${room.number} has no bed ${req.bed}.`);
  }

  const taken = await tx
    .select({ roomId: BR.roomId, bed: BR.bed, id: B.id, fullName: B.fullName, checkIn: B.checkIn, checkOut: B.checkOut })
    .from(BR)
    .innerJoin(B, eq(B.id, BR.bookingId))
    .where(
      and(
        inArray(BR.roomId, ids),
        inArray(B.status, [...ACTIVE_BOOKING_STATUSES]),
        lt(B.checkIn, p.checkOut),
        gt(B.checkOut, p.checkIn),
        p.excludeBookingId ? ne(B.id, p.excludeBookingId) : undefined,
      ),
    );
  for (const req of p.rooms) {
    const clash = taken.find((t) => t.roomId === req.roomId && (req.bed === 0 || t.bed === 0 || t.bed === req.bed));
    if (clash) {
      const room = byId.get(req.roomId)!;
      const what = clash.bed > 0 ? `Room ${room.number}, bed ${clash.bed}` : `Room ${room.number}`;
      throw new BookingConflictError(
        `${what} is already booked by ${clash.id} (${clash.fullName}, ${shortDate(clash.checkIn)} – ${shortDate(clash.checkOut)}).`,
      );
    }
  }

  if (p.includeBlocks === false) return;
  const blocks = await tx
    .select()
    .from(RB)
    .where(and(inArray(RB.roomId, ids), lt(RB.startDate, p.checkOut), gt(RB.endDate, p.checkIn)));
  if (blocks[0]) {
    const b = blocks[0];
    const room = byId.get(b.roomId)!;
    throw new BookingConflictError(
      `Room ${room.number} is blocked ${shortDate(b.startDate)} – ${shortDate(b.endDate)}${b.reason ? ` (${b.reason})` : ""}.`,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Audit log                                                           */
/* ------------------------------------------------------------------ */

export async function writeAudit(
  tx: Tx | Db,
  e: { entity: string; entityId: string; action: string; actor: string; before?: unknown; after?: unknown },
): Promise<void> {
  await tx.insert(auditLog).values({ ...e, before: e.before ?? null, after: e.after ?? null });
}

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

export type BookingRow = typeof B.$inferSelect;
type RoomRow = typeof R.$inferSelect;

export function toRoom(r: RoomRow): Room {
  return {
    id: r.id,
    number: r.number,
    floor: r.floor,
    type: r.type === "bunk" ? "bunk" : "family",
    capacity: r.capacity,
    beds: r.beds,
    active: r.active,
    notes: r.notes,
  };
}

export async function bookingsWithRooms(db: Db | Tx, rows: BookingRow[]): Promise<Booking[]> {
  return withRooms(db, rows);
}

export function toBooking(r: BookingRow, assignedRooms: AssignedRoom[]): Booking {
  return {
    id: r.id,
    status: r.status as BookingStatus,
    source: r.source as BookingSource,
    checkIn: r.checkIn,
    checkOut: r.checkOut,
    guests: r.guests,
    rooms: r.roomsRequested,
    roomType: r.roomType,
    fullName: r.fullName,
    mobile: r.mobile,
    altMobile: r.altMobile,
    email: r.email,
    specialRequest: r.specialRequest,
    acknowledgedTimings: r.acknowledgedTimings,
    idProofType: r.idProofType,
    idProofNumber: r.idProofNumber,
    idProof2Type: r.idProof2Type,
    idProof2Number: r.idProof2Number,
    amount: r.amount,
    advance: r.advance,
    paymentMode: r.paymentMode,
    notes: r.notes,
    assignedRooms,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    payment: { provider: r.paymentProvider, status: r.paymentStatus as Booking["payment"]["status"] },
  };
}

async function assignedRoomsFor(db: Db | Tx, ids: string[]): Promise<Map<string, AssignedRoom[]>> {
  const map = new Map<string, AssignedRoom[]>();
  if (ids.length === 0) return map;
  const rows = await db
    .select({ bookingId: BR.bookingId, roomId: BR.roomId, bed: BR.bed, roomNumber: R.number })
    .from(BR)
    .innerJoin(R, eq(R.id, BR.roomId))
    .where(inArray(BR.bookingId, ids))
    .orderBy(asc(R.number), asc(BR.bed));
  for (const { bookingId, ...room } of rows) {
    const list = map.get(bookingId) ?? [];
    list.push(room);
    map.set(bookingId, list);
  }
  return map;
}

async function withRooms(db: Db | Tx, rows: BookingRow[]): Promise<Booking[]> {
  const rooms = await assignedRoomsFor(
    db,
    rows.map((r) => r.id),
  );
  return rows.map((r) => toBooking(r, rooms.get(r.id) ?? []));
}

/* ------------------------------------------------------------------ */
/* Repositories                                                        */
/* ------------------------------------------------------------------ */

export interface BookingRepository {
  create(input: BookingRequestInput): Promise<Booking>;
  list(): Promise<Booking[]>;
  get(id: string): Promise<Booking | null>;
  /** `assignedRoom` is a room number ("" clears the assignment); omitted = unchanged. */
  updateStatus(id: string, status: BookingStatus, assignedRoom?: string): Promise<Booking | null>;
}

export interface MessageRepository {
  create(input: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage>;
  list(): Promise<ContactMessage[]>;
}

export interface RoomRepository {
  list(): Promise<Room[]>;
}

export class PgBookingRepository implements BookingRepository {
  constructor(
    private db: () => Promise<Db> = getDb,
    private payment: () => { id: string; enabled: boolean } = () => ({ id: "none", enabled: false }),
  ) {}

  async create(input: BookingRequestInput): Promise<Booking> {
    const db = await this.db();
    const provider = this.payment();
    for (let attempt = 0; attempt < 5; attempt++) {
      const [row] = await db
        .insert(B)
        .values({
          id: generateBookingReference(),
          status: "requested",
          source: "website",
          fullName: input.fullName,
          mobile: input.mobile,
          email: input.email,
          guests: input.guests,
          roomsRequested: input.rooms,
          roomType: input.roomType,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          specialRequest: input.specialRequest,
          acknowledgedTimings: input.acknowledgedTimings,
          paymentProvider: provider.id,
          paymentStatus: provider.enabled ? "pending" : "not-required",
        })
        .onConflictDoNothing()
        .returning();
      if (row) {
        await writeAudit(db, { entity: "booking", entityId: row.id, action: "create", actor: "website", after: row });
        return toBooking(row, []);
      }
    }
    throw new Error("Could not allocate a unique booking reference.");
  }

  async list(): Promise<Booking[]> {
    const db = await this.db();
    return withRooms(db, await db.select().from(B).orderBy(desc(B.createdAt)));
  }

  async get(id: string): Promise<Booking | null> {
    const db = await this.db();
    const [row] = await db.select().from(B).where(eq(B.id, id));
    return row ? (await withRooms(db, [row]))[0]! : null;
  }

  async updateStatus(id: string, status: BookingStatus, assignedRoom?: string): Promise<Booking | null> {
    const db = await this.db();
    return db.transaction(async (tx) => {
      const [before] = await tx.select().from(B).where(eq(B.id, id)).for("update");
      if (!before) return null;
      const beforeRooms = (await assignedRoomsFor(tx, [id])).get(id) ?? [];

      let rooms: RoomRequest[] = beforeRooms.map(({ roomId, bed }) => ({ roomId, bed }));
      if (assignedRoom !== undefined) {
        const number = Number.parseInt(assignedRoom, 10);
        if (!assignedRoom) rooms = [];
        else {
          const [room] = await tx.select().from(R).where(eq(R.number, number));
          if (!room) throw new BookingConflictError(`Room ${assignedRoom} does not exist.`);
          rooms = [{ roomId: room.id, bed: 0 }];
        }
      }
      if ((ACTIVE_BOOKING_STATUSES as readonly string[]).includes(status)) {
        await assertRoomsFree(tx, { checkIn: before.checkIn, checkOut: before.checkOut, rooms, excludeBookingId: id });
      }
      if (assignedRoom !== undefined) {
        await tx.delete(BR).where(eq(BR.bookingId, id));
        if (rooms.length) await tx.insert(BR).values(rooms.map((r) => ({ ...r, bookingId: id })));
      }
      const [after] = await tx.update(B).set({ status, updatedAt: new Date() }).where(eq(B.id, id)).returning();
      const afterRooms = (await assignedRoomsFor(tx, [id])).get(id) ?? [];
      await writeAudit(tx, {
        entity: "booking",
        entityId: id,
        action: "update",
        actor: process.env.ADMIN_USER || "admin",
        before: { status: before.status, rooms: beforeRooms.map((r) => r.roomNumber) },
        after: { status, rooms: afterRooms.map((r) => r.roomNumber) },
      });
      return toBooking(after!, afterRooms);
    });
  }
}

export class PgMessageRepository implements MessageRepository {
  constructor(private db: () => Promise<Db> = getDb) {}

  async create(input: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const db = await this.db();
    const [row] = await db
      .insert(M)
      .values({ ...input, id: `MSG-${Date.now().toString(36).toUpperCase()}${randomInt(36 ** 2).toString(36).toUpperCase()}` })
      .returning();
    return toMessage(row!);
  }

  async list(): Promise<ContactMessage[]> {
    const db = await this.db();
    return (await db.select().from(M).orderBy(desc(M.createdAt))).map(toMessage);
  }
}

function toMessage(r: typeof M.$inferSelect): ContactMessage {
  return {
    id: r.id,
    topic: r.topic ?? undefined,
    name: r.name,
    mobile: r.mobile,
    email: r.email,
    message: r.message,
    createdAt: r.createdAt.toISOString(),
  };
}

export class PgRoomRepository implements RoomRepository {
  constructor(private db: () => Promise<Db> = getDb) {}

  async list(): Promise<Room[]> {
    const db = await this.db();
    return (await db.select().from(R).orderBy(asc(R.number))).map(toRoom);
  }
}
