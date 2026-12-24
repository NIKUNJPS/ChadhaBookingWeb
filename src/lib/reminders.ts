/**
 * Stay reminders — sent automatically 10 days, 5 days, 2 days and 24 hours before check-in,
 * to the owners only (98224 19165 · 70577 00566). Nothing is sent to the guest.
 *
 * • Checked about once an hour from the keep-alive ping (src/instrumentation.ts → /api/health),
 *   and can be triggered by hand at /api/cron/reminders. Not more often: every check wakes the
 *   Neon database, and its free plan has a monthly limit on awake time.
 * • Each reminder is recorded in `booking_reminders`, so it goes out once even if the server
 *   restarts or two pings overlap.
 * • Messages go out only between 8:00 AM and 9:00 PM India time.
 * • A reminder is skipped if the booking was made inside its window (a booking made 4 days
 *   ahead gets the 2-day and 24-hour reminders, not "5 days").
 * • Reminders cover confirmed bookings and requests still waiting for an answer.
 */
import "server-only";
import { and, inArray, lte, gte, sql } from "drizzle-orm";
import type { Booking } from "@/types";
import { getDb, schema } from "@/lib/db/client";
import { bookingsWithRooms } from "@/lib/booking/repository";
import { isOfflineMark } from "@/lib/booking/occupancy";
import { addDays, nightsBetween, todayIST } from "@/lib/booking/validation";
import { fmtLong, roomsLabel } from "@/lib/booking/format";
import { notifyOwners, ownerChannelConfigured } from "@/lib/notify";

const B = schema.bookings;
const R = schema.bookingReminders;

/** Reminder kinds: sent when check-in is between `min` and `days` days away (India dates). */
export const REMINDERS = [
  { kind: "10d", days: 10, min: 6, label: "in 10 days" },
  { kind: "5d", days: 5, min: 3, label: "in 5 days" },
  { kind: "2d", days: 2, min: 2, label: "in 2 days" },
  { kind: "24h", days: 1, min: 1, label: "tomorrow" },
] as const;
type Reminder = (typeof REMINDERS)[number];

const SEND_FROM_HOUR = 8;
const SEND_UNTIL_HOUR = 21;

const istHour = (d = new Date()) =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(d));
const istDate = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);

const whenText = (r: Reminder, daysLeft: number) =>
  r.kind === "24h" ? "tomorrow" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;

function ownerText(b: Booking, r: Reminder, daysLeft: number) {
  const n = nightsBetween(b.checkIn, b.checkOut);
  return [
    `⏰ Arrival ${whenText(r, daysLeft)} — Chadha Dharamshala`,
    b.status === "requested" ? "⚠️ Still a REQUEST — not confirmed yet" : "",
    `Ref: ${b.id}`,
    `Name: ${b.fullName}`,
    `Mobile: +91 ${b.mobile}`,
    `Check-in: ${fmtLong(b.checkIn)}`,
    `Check-out: ${fmtLong(b.checkOut)} (${n} night${n === 1 ? "" : "s"})`,
    `Guests: ${b.guests} | Room: ${b.assignedRooms.length ? roomsLabel(b.assignedRooms) : `${b.rooms} to assign`}`,
    b.amount > b.advance ? `Balance due: ₹${(b.amount - b.advance).toLocaleString("en-IN")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export interface ReminderRun {
  skipped?: string;
  checked: number;
  sent: { id: string; kind: string; channels: string }[];
}

async function run(now = new Date()): Promise<ReminderRun> {
  const result: ReminderRun = { checked: 0, sent: [] };
  if (!ownerChannelConfigured()) {
    return { ...result, skipped: "no owner notification channel configured (CALLMEBOT_APIKEYS / FAST2SMS_API_KEY)" };
  }
  const hour = istHour(now);
  if (hour < SEND_FROM_HOUR || hour >= SEND_UNTIL_HOUR) return { ...result, skipped: "outside 8 AM – 9 PM India time" };

  const today = todayIST();
  const db = await getDb();
  const rows = await db
    .select()
    .from(B)
    .where(and(inArray(B.status, ["requested", "confirmed"]), gte(B.checkIn, addDays(today, 1)), lte(B.checkIn, addDays(today, 10))));
  if (!rows.length) return result;

  const upcoming = (await bookingsWithRooms(db, rows)).filter((b) => !isOfflineMark(b));
  if (!upcoming.length) return result;
  const done = await db
    .select({ bookingId: R.bookingId, kind: R.kind })
    .from(R)
    .where(inArray(R.bookingId, upcoming.map((b) => b.id)));
  const already = new Set(done.map((d) => `${d.bookingId}:${d.kind}`));

  for (const b of upcoming) {
    result.checked++;
    const daysLeft = nightsBetween(today, b.checkIn);
    const r = REMINDERS.find((x) => daysLeft <= x.days && daysLeft >= x.min);
    if (!r || already.has(`${b.id}:${r.kind}`)) continue;
    // Booked inside this window → the booking is fresh news already; wait for the next one.
    if (istDate(new Date(b.createdAt)) > addDays(b.checkIn, -r.days)) continue;

    // Claim it first so overlapping runs never send twice.
    const claimed = await db.insert(R).values({ bookingId: b.id, kind: r.kind }).onConflictDoNothing().returning();
    if (!claimed.length) continue;

    const sent = await notifyOwners(ownerText(b, r, daysLeft));
    const channels = sent ? "owner" : "";
    if (!channels) {
      // Nothing was delivered — release the claim so the next run retries.
      await db.delete(R).where(sql`${R.bookingId} = ${b.id} and ${R.kind} = ${r.kind}`);
      continue;
    }
    await db.update(R).set({ channels }).where(sql`${R.bookingId} = ${b.id} and ${R.kind} = ${r.kind}`);
    result.sent.push({ id: b.id, kind: r.kind, channels });
  }
  if (result.sent.length) console.info("[reminders] sent", result.sent);
  return result;
}

const g = globalThis as unknown as { __remindersRunning?: Promise<ReminderRun>; __remindersLastRun?: number };

/** Runs the reminder check (one at a time). Never throws. */
export function runReminders(): Promise<ReminderRun> {
  g.__remindersRunning ??= run()
    .catch((err: unknown) => {
      console.error("[reminders] run failed", err);
      return { checked: 0, sent: [], skipped: "error — see logs" };
    })
    .finally(() => {
      g.__remindersRunning = undefined;
      g.__remindersLastRun = Date.now();
    });
  return g.__remindersRunning;
}

/**
 * Same as runReminders, but at most once every `minMs` (default 1 hour). Fire-and-forget.
 * The first check waits until the server has been up for a few minutes, so a restart loop
 * doesn't wake the database again and again.
 */
export function runRemindersThrottled(minMs = 60 * 60_000): void {
  if (g.__remindersRunning || (g.__remindersLastRun && Date.now() - g.__remindersLastRun < minMs)) return;
  if (!g.__remindersLastRun && process.uptime() < 3 * 60) return;
  void runReminders();
}
