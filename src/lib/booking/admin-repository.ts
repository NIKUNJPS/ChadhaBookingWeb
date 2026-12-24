/**
 * Admin-side data access: create/edit bookings, status changes, availability, rooms,
 * maintenance blocks, settings and the audit log. All writes that affect room occupancy
 * run in a transaction through `assertRoomsFree` (see repository.ts).
 */
import { and, asc, count, desc, eq, gt, ilike, inArray, lt, lte, or, sql, type SQL } from "drizzle-orm";
import {
  ACTIVE_BOOKING_STATUSES,
  type AuditEntry,
  type Booking,
  type BookingStatus,
  type Room,
  type RoomBlock,
  type RoomRequest,
} from "@/types";
import { getDb, schema, type Db, type Tx } from "@/lib/db/client";
import type { AdminBookingInput } from "./admin-validation";
import type { BookingFilters } from "./filters";
import { addDays } from "./validation";
import {
  assertRoomsFree,
  BookingConflictError,
  bookingsWithRooms,
  generateBookingReference,
  toRoom,
  writeAudit,
  type BookingRow,
} from "./repository";

const { bookings: B, bookingRooms: BR, rooms: R, roomBlocks: RB, auditLog: A, settings: S } = schema;

const isActive = (s: string) => (ACTIVE_BOOKING_STATUSES as readonly string[]).includes(s);

export interface RoomAvailability {
  room: Room;
  /** Whole room free for every night of the stay. */
  free: boolean;
  /** Bunk beds free for every night (bunk rooms only). */
  freeBeds: number[];
  /** Why the room isn't free, e.g. "CDS-261104-7K3Q · Sharma" or "Blocked: painting". */
  reason: string;
}

export interface AdminSettings {
  bunkPerBed: boolean;
}

export interface RoomUpdate {
  floor: string;
  type: Room["type"];
  capacity: number;
  beds: number;
  active: boolean;
  notes: string;
}

/** Booking fields recorded in the audit log, plus the room list. */
function snapshot(row: BookingRow, rooms: RoomRequest[] | { roomNumber: number; bed: number }[]): Record<string, unknown> {
  const { createdAt: _c, updatedAt: _u, ...rest } = row;
  return { ...rest, rooms: rooms.map((r) => ("roomNumber" in r ? (r.bed ? `${r.roomNumber}/${r.bed}` : r.roomNumber) : r)) };
}

/** Keeps only the keys whose values differ, so the history shows what actually changed. */
function diff(before: Record<string, unknown>, after: Record<string, unknown>) {
  const b: Record<string, unknown> = {};
  const a: Record<string, unknown> = {};
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      b[key] = before[key];
      a[key] = after[key];
    }
  }
  return { before: b, after: a, changed: Object.keys(a).length > 0 };
}

export class PgAdminRepository {
  constructor(private db: () => Promise<Db> = getDb) {}

  /* ----------------------------- Bookings ----------------------------- */

  async getBooking(id: string): Promise<Booking | null> {
    const db = await this.db();
    const [row] = await db.select().from(B).where(eq(B.id, id));
    return row ? (await bookingsWithRooms(db, [row]))[0]! : null;
  }

  async listBookings(opts: { status?: BookingStatus[] } = {}): Promise<Booking[]> {
    const db = await this.db();
    const rows = await db
      .select()
      .from(B)
      .where(opts.status?.length ? inArray(B.status, opts.status) : undefined)
      .orderBy(desc(B.checkIn), desc(B.createdAt));
    return bookingsWithRooms(db, rows);
  }

  /** Bookings list: search (name, phone, reference, room number), filters, sorting and paging. */
  async searchBookings(f: BookingFilters, page: { limit: number; offset: number }): Promise<{ rows: Booking[]; total: number }> {
    const db = await this.db();
    const conds: (SQL | undefined)[] = [];

    if (f.q) {
      // Escape LIKE wildcards so "%" or "_" in a search are matched literally.
      const like = `%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      const digits = f.q.replace(/\D/g, "");
      const options: (SQL | undefined)[] = [ilike(B.fullName, like), ilike(B.id, like)];
      if (digits.length >= 3) options.push(ilike(B.mobile, `%${digits}%`), ilike(B.altMobile, `%${digits}%`));
      if (/^\d{1,3}$/.test(f.q)) {
        options.push(
          inArray(
            B.id,
            db.select({ id: BR.bookingId }).from(BR).innerJoin(R, eq(R.id, BR.roomId)).where(eq(R.number, Number(f.q))),
          ),
        );
      }
      conds.push(or(...options));
    }
    if (f.status === "active") conds.push(inArray(B.status, [...ACTIVE_BOOKING_STATUSES]));
    else if (f.status) conds.push(eq(B.status, f.status));
    if (f.from) conds.push(gt(B.checkOut, f.from));
    if (f.to) conds.push(lte(B.checkIn, f.to));
    if (f.room !== null) {
      conds.push(
        inArray(B.id, db.select({ id: BR.bookingId }).from(BR).innerJoin(R, eq(R.id, BR.roomId)).where(eq(R.number, f.room))),
      );
    }
    const where = and(...conds);

    const column = {
      checkIn: B.checkIn,
      created: B.createdAt,
      name: sql`lower(${B.fullName})`,
      balance: sql`${B.amount} - ${B.advance}`,
    }[f.sort];
    const order = f.dir === "asc" ? asc(column) : desc(column);

    const [rows, [{ total } = { total: 0 }]] = await Promise.all([
      db.select().from(B).where(where).orderBy(order, desc(B.createdAt)).limit(page.limit).offset(page.offset),
      db.select({ total: count() }).from(B).where(where),
    ]);
    return { rows: await bookingsWithRooms(db, rows), total: Number(total) };
  }

  /** Bookings whose stay touches [from, to) — for calendars, arrivals and occupancy. */
  async bookingsBetween(from: string, to: string, opts: { status?: readonly BookingStatus[] } = {}): Promise<Booking[]> {
    const db = await this.db();
    const rows = await db
      .select()
      .from(B)
      .where(and(lt(B.checkIn, to), gt(B.checkOut, from), opts.status ? inArray(B.status, [...opts.status]) : undefined))
      .orderBy(asc(B.checkIn));
    return bookingsWithRooms(db, rows);
  }

  /** Bookings arriving on a date (check-in = date), any status except cancelled. */
  async arrivalsOn(date: string): Promise<Booking[]> {
    const db = await this.db();
    const rows = await db
      .select()
      .from(B)
      .where(and(eq(B.checkIn, date), inArray(B.status, ["requested", "confirmed", "checked-in", "checked-out", "no-show"])))
      .orderBy(asc(B.fullName));
    return bookingsWithRooms(db, rows);
  }

  /** Create (no id) or update a booking. Throws BookingConflictError if a room is taken. */
  async saveBooking(input: AdminBookingInput, actor: string, id?: string): Promise<Booking> {
    const db = await this.db();
    return db.transaction(async (tx) => {
      let before: BookingRow | undefined;
      let beforeRooms: RoomRequest[] = [];
      if (id) {
        [before] = await tx.select().from(B).where(eq(B.id, id)).for("update");
        if (!before) throw new BookingConflictError(`Booking ${id} no longer exists.`);
        beforeRooms = await tx
          .select({ roomId: BR.roomId, bed: BR.bed })
          .from(BR)
          .where(eq(BR.bookingId, id));
      }

      if (isActive(input.status)) {
        await assertRoomsFree(tx, { checkIn: input.checkIn, checkOut: input.checkOut, rooms: input.rooms, excludeBookingId: id });
      }

      const values = {
        status: input.status,
        source: input.source,
        fullName: input.fullName,
        mobile: input.mobile,
        altMobile: input.altMobile,
        email: input.email,
        guests: input.guests,
        roomsRequested: before ? before.roomsRequested : Math.max(1, input.rooms.length),
        idProofType: input.idProofType,
        idProofNumber: input.idProofNumber,
        idProof2Type: input.idProof2Type,
        idProof2Number: input.idProof2Number,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        amount: input.amount,
        advance: input.advance,
        paymentMode: input.paymentMode,
        notes: input.notes,
        specialRequest: input.specialRequest,
        updatedAt: new Date(),
      };

      let row: BookingRow | undefined;
      if (id) {
        [row] = await tx.update(B).set(values).where(eq(B.id, id)).returning();
      } else {
        for (let attempt = 0; attempt < 5 && !row; attempt++) {
          [row] = await tx
            .insert(B)
            .values({ ...values, id: generateBookingReference(), acknowledgedTimings: true })
            .onConflictDoNothing()
            .returning();
        }
        if (!row) throw new Error("Could not allocate a unique booking reference.");
      }

      await tx.delete(BR).where(eq(BR.bookingId, row!.id));
      if (input.rooms.length) await tx.insert(BR).values(input.rooms.map((r) => ({ ...r, bookingId: row!.id })));

      const after = (await bookingsWithRooms(tx, [row!]))[0]!;
      if (before) {
        const roomsBefore = await this.numbered(tx, beforeRooms);
        const d = diff(snapshot(before, roomsBefore), snapshot(row!, after.assignedRooms));
        if (d.changed) await writeAudit(tx, { entity: "booking", entityId: row!.id, action: "update", actor, before: d.before, after: d.after });
      } else {
        await writeAudit(tx, { entity: "booking", entityId: row!.id, action: "create", actor, after: snapshot(row!, after.assignedRooms) });
      }
      return after;
    });
  }

  /** Status change only (buttons on the booking page / inbox). Re-checks rooms when reactivating. */
  async setStatus(id: string, status: BookingStatus, actor: string): Promise<Booking> {
    const db = await this.db();
    return db.transaction(async (tx) => {
      const [before] = await tx.select().from(B).where(eq(B.id, id)).for("update");
      if (!before) throw new BookingConflictError(`Booking ${id} no longer exists.`);
      if (before.status === status) return (await bookingsWithRooms(tx, [before]))[0]!;
      const rooms = await tx.select({ roomId: BR.roomId, bed: BR.bed }).from(BR).where(eq(BR.bookingId, id));
      if ((status === "confirmed" || status === "checked-in") && rooms.length === 0)
        throw new BookingConflictError("Assign a room before confirming this booking.");
      if (status === "checked-in" && (!before.idProofNumber || !before.idProof2Number))
        throw new BookingConflictError("Record both ID proofs (Edit booking) before checking in.");
      if (isActive(status) && !isActive(before.status)) {
        await assertRoomsFree(tx, { checkIn: before.checkIn, checkOut: before.checkOut, rooms, excludeBookingId: id });
      }
      const [row] = await tx.update(B).set({ status, updatedAt: new Date() }).where(eq(B.id, id)).returning();
      await writeAudit(tx, { entity: "booking", entityId: id, action: "status", actor, before: { status: before.status }, after: { status } });
      return (await bookingsWithRooms(tx, [row!]))[0]!;
    });
  }

  /**
   * Calendar "Offline" tick: books a whole room for the night of `date` without guest details
   * (they can be added later with Edit). Ticking again after unticking reuses the same record.
   */
  async bookOffline(roomId: number, date: string, actor: string): Promise<void> {
    const db = await this.db();
    const checkOut = addDays(date, 1);
    await db.transaction(async (tx) => {
      const rooms = [{ roomId, bed: 0 }];
      await assertRoomsFree(tx, { checkIn: date, checkOut, rooms });
      const [old] = await tx
        .select({ id: B.id })
        .from(B)
        .innerJoin(BR, eq(BR.bookingId, B.id))
        .where(
          and(eq(B.source, "offline"), eq(B.status, "cancelled"), eq(B.mobile, ""), eq(B.checkIn, date), eq(B.checkOut, checkOut), eq(BR.roomId, roomId)),
        )
        .limit(1);
      if (old) {
        await tx.update(B).set({ status: "confirmed", updatedAt: new Date() }).where(eq(B.id, old.id));
        await writeAudit(tx, { entity: "booking", entityId: old.id, action: "status", actor, before: { status: "cancelled" }, after: { status: "confirmed" } });
        return;
      }
      let row: BookingRow | undefined;
      for (let attempt = 0; attempt < 5 && !row; attempt++) {
        [row] = await tx
          .insert(B)
          .values({
            id: generateBookingReference(),
            status: "confirmed",
            source: "offline",
            fullName: "Offline booking",
            mobile: "",
            guests: 0, // not known yet
            checkIn: date,
            checkOut,
            acknowledgedTimings: true,
          })
          .onConflictDoNothing()
          .returning();
      }
      if (!row) throw new Error("Could not allocate a unique booking reference.");
      await tx.insert(BR).values(rooms.map((r) => ({ ...r, bookingId: row.id })));
      await writeAudit(tx, { entity: "booking", entityId: row.id, action: "create", actor, after: snapshot(row, await this.numbered(tx, rooms)) });
    });
  }

  /** Unticking "Offline": frees the room. The record is kept as Cancelled. */
  async cancelOffline(id: string, actor: string): Promise<void> {
    const booking = await this.getBooking(id);
    if (!booking || booking.source !== "offline") throw new BookingConflictError("This offline booking no longer exists.");
    await this.setStatus(id, "cancelled", actor);
  }

  /** Assign rooms to a web request and confirm it in one step (inbox). */
  async assignAndConfirm(id: string, rooms: RoomRequest[], actor: string): Promise<Booking> {
    const db = await this.db();
    return db.transaction(async (tx) => {
      const [before] = await tx.select().from(B).where(eq(B.id, id)).for("update");
      if (!before) throw new BookingConflictError(`Booking ${id} no longer exists.`);
      if (rooms.length === 0) throw new BookingConflictError("Select at least one room.");
      await assertRoomsFree(tx, { checkIn: before.checkIn, checkOut: before.checkOut, rooms, excludeBookingId: id });
      await tx.delete(BR).where(eq(BR.bookingId, id));
      await tx.insert(BR).values(rooms.map((r) => ({ ...r, bookingId: id })));
      const [row] = await tx.update(B).set({ status: "confirmed", updatedAt: new Date() }).where(eq(B.id, id)).returning();
      const after = (await bookingsWithRooms(tx, [row!]))[0]!;
      await writeAudit(tx, {
        entity: "booking",
        entityId: id,
        action: "confirm",
        actor,
        before: { status: before.status },
        after: { status: "confirmed", rooms: after.assignedRooms.map((r) => r.roomNumber) },
      });
      return after;
    });
  }

  /** Moves a booking to new dates and/or moves one of its rooms to another room (timeline drag). */
  async moveBooking(id: string, move: { checkIn: string; checkOut: string; fromRoomId?: number; toRoomId?: number }, actor: string) {
    const db = await this.db();
    return db.transaction(async (tx) => {
      const [before] = await tx.select().from(B).where(eq(B.id, id)).for("update");
      if (!before) throw new BookingConflictError(`Booking ${id} no longer exists.`);
      const current = await tx.select({ roomId: BR.roomId, bed: BR.bed }).from(BR).where(eq(BR.bookingId, id));
      // Dropping an unassigned request on a room assigns it; otherwise only the dragged room changes.
      const rooms =
        current.length === 0 && move.toRoomId !== undefined
          ? [{ roomId: move.toRoomId, bed: 0 }]
          : current.map((r) =>
              move.fromRoomId !== undefined && move.toRoomId !== undefined && r.roomId === move.fromRoomId
                ? { roomId: move.toRoomId, bed: 0 }
                : r,
            );
      if (new Set(rooms.map((r) => `${r.roomId}:${r.bed}`)).size !== rooms.length)
        throw new BookingConflictError("This booking already has that room.");
      if (isActive(before.status)) {
        await assertRoomsFree(tx, { checkIn: move.checkIn, checkOut: move.checkOut, rooms, excludeBookingId: id });
      }
      await tx.delete(BR).where(eq(BR.bookingId, id));
      if (rooms.length) await tx.insert(BR).values(rooms.map((r) => ({ ...r, bookingId: id })));
      const [row] = await tx.update(B).set({ checkIn: move.checkIn, checkOut: move.checkOut, updatedAt: new Date() }).where(eq(B.id, id)).returning();
      const after = (await bookingsWithRooms(tx, [row!]))[0]!;
      const d = diff(snapshot(before, await this.numbered(tx, current)), snapshot(row!, after.assignedRooms));
      if (d.changed) await writeAudit(tx, { entity: "booking", entityId: id, action: "move", actor, before: d.before, after: d.after });
      return after;
    });
  }

  private async numbered(tx: Tx, rooms: RoomRequest[]) {
    if (!rooms.length) return [];
    const rows = await tx.select({ id: R.id, number: R.number }).from(R).where(inArray(R.id, rooms.map((r) => r.roomId)));
    return rooms
      .map((r) => ({ roomNumber: rows.find((x) => x.id === r.roomId)?.number ?? 0, bed: r.bed }))
      .sort((a, b) => a.roomNumber - b.roomNumber || a.bed - b.bed);
  }

  /** Free / taken status of every room for the nights [checkIn, checkOut). */
  async availability(checkIn: string, checkOut: string, excludeBookingId?: string): Promise<RoomAvailability[]> {
    const db = await this.db();
    const [rooms, taken, blocks] = await Promise.all([
      db.select().from(R).orderBy(asc(R.number)),
      db
        .select({ roomId: BR.roomId, bed: BR.bed, id: B.id, fullName: B.fullName })
        .from(BR)
        .innerJoin(B, eq(B.id, BR.bookingId))
        .where(and(inArray(B.status, [...ACTIVE_BOOKING_STATUSES]), lt(B.checkIn, checkOut), gt(B.checkOut, checkIn))),
      db.select().from(RB).where(and(lt(RB.startDate, checkOut), gt(RB.endDate, checkIn))),
    ]);
    return rooms.map((r) => {
      const room = toRoom(r);
      const mine = taken.filter((t) => t.roomId === r.id && t.id !== excludeBookingId);
      const block = blocks.find((b) => b.roomId === r.id);
      const wholeTaken = mine.some((t) => t.bed === 0);
      const freeBeds =
        room.type === "bunk" && !block && !wholeTaken && room.active
          ? Array.from({ length: room.beds }, (_, i) => i + 1).filter((bed) => !mine.some((t) => t.bed === bed))
          : [];
      const reason = !room.active
        ? "Inactive"
        : block
          ? `Blocked${block.reason ? `: ${block.reason}` : ""}`
          : mine[0]
            ? [...new Set(mine.map((t) => `${t.id} · ${t.fullName}`))].join(", ")
            : "";
      return { room, free: room.active && !block && mine.length === 0, freeBeds, reason };
    });
  }

  async history(entity: string, entityId: string): Promise<AuditEntry[]> {
    const db = await this.db();
    const rows = await db
      .select()
      .from(A)
      .where(and(eq(A.entity, entity), eq(A.entityId, entityId)))
      .orderBy(desc(A.at), desc(A.id));
    return rows.map((r) => ({
      id: r.id,
      entity: r.entity,
      entityId: r.entityId,
      action: r.action,
      actor: r.actor,
      at: r.at.toISOString(),
      before: (r.before as Record<string, unknown> | null) ?? null,
      after: (r.after as Record<string, unknown> | null) ?? null,
    }));
  }

  /* ------------------------------ Rooms ------------------------------- */

  async listRooms(): Promise<Room[]> {
    const db = await this.db();
    return (await db.select().from(R).orderBy(asc(R.number))).map(toRoom);
  }

  async getRoomByNumber(number: number): Promise<Room | null> {
    const db = await this.db();
    const [row] = await db.select().from(R).where(eq(R.number, number));
    return row ? toRoom(row) : null;
  }

  async updateRoom(id: number, patch: RoomUpdate, actor: string): Promise<Room> {
    const db = await this.db();
    return db.transaction(async (tx) => {
      const [before] = await tx.select().from(R).where(eq(R.id, id)).for("update");
      if (!before) throw new BookingConflictError("Room not found.");
      const [row] = await tx.update(R).set({ ...patch, updatedAt: new Date() }).where(eq(R.id, id)).returning();
      const { createdAt: _a, updatedAt: _b, ...b } = before;
      const { createdAt: _c, updatedAt: _d, ...a } = row!;
      const d = diff(b, a);
      if (d.changed) await writeAudit(tx, { entity: "room", entityId: String(before.number), action: "update", actor, before: d.before, after: d.after });
      return toRoom(row!);
    });
  }

  /** Bookings that used a room, newest first (room history page). */
  async roomBookings(roomId: number, limit = 100): Promise<Booking[]> {
    const db = await this.db();
    const ids = db.select({ id: BR.bookingId }).from(BR).where(eq(BR.roomId, roomId));
    const rows = await db.select().from(B).where(inArray(B.id, ids)).orderBy(desc(B.checkIn)).limit(limit);
    return bookingsWithRooms(db, rows);
  }

  async listBlocks(opts: { roomId?: number; from?: string; to?: string } = {}): Promise<RoomBlock[]> {
    const db = await this.db();
    const rows = await db
      .select({ block: RB, number: R.number })
      .from(RB)
      .innerJoin(R, eq(R.id, RB.roomId))
      .where(
        and(
          opts.roomId ? eq(RB.roomId, opts.roomId) : undefined,
          opts.to ? lt(RB.startDate, opts.to) : undefined,
          opts.from ? gt(RB.endDate, opts.from) : undefined,
        ),
      )
      .orderBy(asc(RB.startDate));
    return rows.map(({ block, number }) => ({
      id: block.id,
      roomId: block.roomId,
      roomNumber: number,
      startDate: block.startDate,
      endDate: block.endDate,
      reason: block.reason,
    }));
  }

  /** Blocks a room for the nights [startDate, endDate). Refuses if a booking holds the room then. */
  async addBlock(input: { roomId: number; startDate: string; endDate: string; reason: string }, actor: string): Promise<void> {
    const db = await this.db();
    await db.transaction(async (tx) => {
      await assertRoomsFree(tx, {
        checkIn: input.startDate,
        checkOut: input.endDate,
        rooms: [{ roomId: input.roomId, bed: 0 }],
        includeBlocks: false,
      });
      const overlapping = await tx
        .select()
        .from(RB)
        .where(and(eq(RB.roomId, input.roomId), lt(RB.startDate, input.endDate), gt(RB.endDate, input.startDate)));
      if (overlapping.length) throw new BookingConflictError("This room already has a block overlapping those dates.");
      const [row] = await tx.insert(RB).values(input).returning();
      await writeAudit(tx, { entity: "block", entityId: String(row!.id), action: "create", actor, after: input });
    });
  }

  /** Ends a maintenance block (blocks aren't bookings, so they can be removed; the audit log keeps a record). */
  async removeBlock(id: number, actor: string): Promise<void> {
    const db = await this.db();
    await db.transaction(async (tx) => {
      const [row] = await tx.delete(RB).where(eq(RB.id, id)).returning();
      if (row) await writeAudit(tx, { entity: "block", entityId: String(id), action: "remove", actor, before: row });
    });
  }

  /* ----------------------------- Settings ----------------------------- */

  async getSettings(): Promise<AdminSettings> {
    const db = await this.db();
    const rows = await db.select().from(S);
    const get = (k: string) => rows.find((r) => r.key === k)?.value;
    return { bunkPerBed: get("bunkPerBed") === true };
  }

  async setSetting<K extends keyof AdminSettings>(key: K, value: AdminSettings[K], actor: string): Promise<void> {
    const db = await this.db();
    await db.transaction(async (tx) => {
      const [before] = await tx.select().from(S).where(eq(S.key, key));
      await tx.insert(S).values({ key, value }).onConflictDoUpdate({ target: S.key, set: { value, updatedAt: new Date() } });
      await writeAudit(tx, { entity: "setting", entityId: key, action: "update", actor, before: { value: before?.value ?? null }, after: { value } });
    });
  }
}
