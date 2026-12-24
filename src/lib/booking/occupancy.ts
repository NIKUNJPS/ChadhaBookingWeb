/**
 * Night-by-night occupancy maths shared by the calendar, timeline, dashboard and reports.
 * Pure functions (safe in client components). A stay covers the nights [checkIn, checkOut).
 */
import type { Booking, BookingStatus, Room, RoomBlock } from "@/types";
import { addDays } from "./validation";

/** Statuses that put guests in a room for the calendar (past stays stay visible as checked-out). */
export const OCCUPYING_STATUSES = ["requested", "confirmed", "checked-in", "checked-out"] as const satisfies readonly BookingStatus[];

export const isOccupying = (s: BookingStatus) => (OCCUPYING_STATUSES as readonly string[]).includes(s);

export const covers = (b: Pick<Booking, "checkIn" | "checkOut">, date: string) => b.checkIn <= date && date < b.checkOut;
export const blockCovers = (b: Pick<RoomBlock, "startDate" | "endDate">, date: string) => b.startDate <= date && date < b.endDate;

/**
 * A room ticked "Offline" on the calendar with no guest details added yet. It holds the room like
 * any booking, but is left out of arrival/departure lists and reminders: there's nobody to list.
 */
export const isOfflineMark = (b: Pick<Booking, "source" | "mobile">) => b.source === "offline" && !b.mobile;

/** Every date in [from, to). */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d < to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** 0 = Monday … 6 = Sunday */
export const weekdayIndex = (iso: string) => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;

/* ------------------------------------------------------------------ */
/* Months                                                              */
/* ------------------------------------------------------------------ */

export const isMonth = (v: string | undefined): v is string => !!v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export function shiftMonth(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export const monthLabel = (ym: string) =>
  new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${ym}-01T00:00:00Z`));

/** Monday-first weeks covering the whole month: `days` spans [start, end). */
export function monthGrid(ym: string): { start: string; end: string; days: string[] } {
  const first = `${ym}-01`;
  const next = `${shiftMonth(ym, 1)}-01`;
  const start = addDays(first, -weekdayIndex(first));
  const lastDay = addDays(next, -1);
  const end = addDays(lastDay, 7 - weekdayIndex(lastDay));
  return { start, end, days: dateRange(start, end) };
}

/* ------------------------------------------------------------------ */
/* Nights                                                              */
/* ------------------------------------------------------------------ */

export interface NightSummary {
  date: string;
  /** Active rooms in the inventory. */
  total: number;
  /** Rooms with at least one guest that night (a partly-filled bunk room counts). */
  occupied: number;
  /** Rooms out of service that night. */
  blocked: number;
  free: number;
  /** Bookings staying that night (including requests without a room yet). */
  staying: Booking[];
  arrivals: Booking[];
  departures: Booking[];
}

export function summarizeNight(date: string, bookings: Booking[], blocks: RoomBlock[], rooms: Room[]): NightSummary {
  const active = rooms.filter((r) => r.active);
  const activeIds = new Set(active.map((r) => r.id));
  const live = bookings.filter((b) => isOccupying(b.status));
  const staying = live.filter((b) => covers(b, date));
  const occupiedIds = new Set(staying.flatMap((b) => b.assignedRooms.map((r) => r.roomId)).filter((id) => activeIds.has(id)));
  const blockedIds = new Set(blocks.filter((b) => blockCovers(b, date) && activeIds.has(b.roomId) && !occupiedIds.has(b.roomId)).map((b) => b.roomId));
  return {
    date,
    total: active.length,
    occupied: occupiedIds.size,
    blocked: blockedIds.size,
    free: active.length - occupiedIds.size - blockedIds.size,
    staying,
    arrivals: live.filter((b) => b.checkIn === date && !isOfflineMark(b)),
    departures: live.filter((b) => b.checkOut === date && !isOfflineMark(b)),
  };
}

export type RoomNight =
  | { kind: "booked"; bookings: { booking: Booking; beds: number[] }[] }
  | { kind: "blocked"; block: RoomBlock }
  | { kind: "free" }
  | { kind: "inactive" };

/** What each room is doing on a night (day panel, timeline). */
export function roomNight(room: Room, date: string, staying: Booking[], blocks: RoomBlock[]): RoomNight {
  const here = staying
    .map((booking) => ({ booking, beds: booking.assignedRooms.filter((a) => a.roomId === room.id).map((a) => a.bed) }))
    .filter((x) => x.beds.length > 0);
  if (here.length) return { kind: "booked", bookings: here };
  const block = blocks.find((b) => b.roomId === room.id && blockCovers(b, date));
  if (block) return { kind: "blocked", block };
  return room.active ? { kind: "free" } : { kind: "inactive" };
}
