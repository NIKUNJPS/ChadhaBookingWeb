/**
 * Year report maths (pure). Stays are counted by the nights [checkIn, checkOut); bookings and
 * revenue are attributed to the month of check-in.
 */
import type { Booking, BookingSource, BookingStatus, Room, RoomBlock } from "@/types";
import { blockCovers, covers, dateRange } from "./occupancy";

/** Bookings that actually happened or will happen (not requests, cancellations or no-shows). */
export const STAY_STATUSES = ["confirmed", "checked-in", "checked-out"] as const satisfies readonly BookingStatus[];
const isStay = (s: BookingStatus) => (STAY_STATUSES as readonly string[]).includes(s);

export interface MonthStats {
  month: string; // YYYY-MM
  /** Room-nights occupied. */
  roomNights: number;
  /** Room-nights available (active rooms × nights, minus blocked rooms). */
  available: number;
  occupancyPct: number;
  /** Stays checking in this month. */
  bookings: number;
  /** Cancelled + no-show bookings with check-in this month. */
  lost: number;
  guests: number;
  revenue: number;
  advance: number;
}

export interface YearReport {
  year: number;
  months: MonthStats[];
  totals: Omit<MonthStats, "month">;
  /** Nights with the most rooms occupied (ties: earlier first). */
  busiest: { date: string; occupied: number; total: number }[];
  sources: Record<BookingSource, number>;
}

export function yearReport(year: number, bookings: Booking[], blocks: RoomBlock[], rooms: Room[]): YearReport {
  const active = rooms.filter((r) => r.active);
  const activeIds = new Set(active.map((r) => r.id));
  const stays = bookings.filter((b) => isStay(b.status));
  const nights = dateRange(`${year}-01-01`, `${year + 1}-01-01`);

  const perNight = nights.map((date) => {
    const occupied = new Set(
      stays.filter((b) => covers(b, date)).flatMap((b) => b.assignedRooms.map((r) => r.roomId).filter((id) => activeIds.has(id))),
    );
    const blocked = blocks.filter((k) => blockCovers(k, date) && activeIds.has(k.roomId) && !occupied.has(k.roomId)).length;
    return { date, occupied: occupied.size, available: active.length - blocked };
  });

  const months: MonthStats[] = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const inMonth = perNight.filter((n) => n.date.startsWith(month));
    const roomNights = inMonth.reduce((s, n) => s + n.occupied, 0);
    const available = inMonth.reduce((s, n) => s + n.available, 0);
    const arriving = bookings.filter((b) => b.checkIn.startsWith(month));
    const kept = arriving.filter((b) => isStay(b.status));
    return {
      month,
      roomNights,
      available,
      occupancyPct: available ? Math.round((roomNights / available) * 1000) / 10 : 0,
      bookings: kept.length,
      lost: arriving.filter((b) => b.status === "cancelled" || b.status === "no-show").length,
      guests: kept.reduce((s, b) => s + b.guests, 0),
      revenue: kept.reduce((s, b) => s + b.amount, 0),
      advance: kept.reduce((s, b) => s + b.advance, 0),
    };
  });

  const sum = (k: keyof Omit<MonthStats, "month" | "occupancyPct">) => months.reduce((s, m) => s + m[k], 0);
  const roomNights = sum("roomNights");
  const available = sum("available");

  const sources: Record<BookingSource, number> = { website: 0, phone: 0, "walk-in": 0, offline: 0 };
  for (const b of stays) if (b.checkIn.startsWith(String(year))) sources[b.source] += 1;

  return {
    year,
    months,
    totals: {
      roomNights,
      available,
      occupancyPct: available ? Math.round((roomNights / available) * 1000) / 10 : 0,
      bookings: sum("bookings"),
      lost: sum("lost"),
      guests: sum("guests"),
      revenue: sum("revenue"),
      advance: sum("advance"),
    },
    busiest: perNight
      .filter((n) => n.occupied > 0)
      .sort((a, b) => b.occupied - a.occupied || a.date.localeCompare(b.date))
      .slice(0, 10)
      .map((n) => ({ date: n.date, occupied: n.occupied, total: active.length })),
    sources,
  };
}
