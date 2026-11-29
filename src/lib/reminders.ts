/**
 * Stay reminders — sent automatically 10 days, 5 days, 2 days and 24 hours before check-in,
 * to the owners (98224 19165 · 70577 00566) and to the guest's own WhatsApp.
 *
 * • Runs every 10 minutes from the keep-alive ping (src/instrumentation.ts → /api/health), and
 *   can be triggered by hand at /api/cron/reminders.
 * • Each reminder is recorded in `booking_reminders`, so it goes out once even if the server
 *   restarts or two pings overlap.
 * • Messages go out only between 8:00 AM and 9:00 PM India time.
 * • A reminder is skipped if the booking was made inside its window (a booking made 4 days
 *   ahead gets the 2-day and 24-hour reminders, not "5 days").
 * • Owners get reminders for confirmed bookings and unanswered requests; guests only once the
 *   booking is confirmed. The owner's message carries a one-tap wa.me link to forward the
 *   reminder to the guest, which works even when no guest channel is configured.
 */
import "server-only";
import { and, inArray, lte, gte, sql } from "drizzle-orm";
import type { Booking } from "@/types";
import { getDb, schema } from "@/lib/db/client";
import { bookingsWithRooms } from "@/lib/booking/repository";
import { addDays, nightsBetween, todayIST } from "@/lib/booking/validation";
import { fmtLong, roomsLabel } from "@/lib/booking/format";
import { siteSettings } from "@/content/site";
import { guestChannelConfigured, notifyGuest, notifyOwners, ownerChannelConfigured } from "@/lib/notify";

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

function ownerText(b: Booking, r: Reminder, daysLeft: number, guestText: string, guestSent: string | null) {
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
    guestSent
      ? `✅ Reminder also sent to the guest (${guestSent}).`
      : b.status === "confirmed"
        ? `Send the reminder to the guest: https://wa.me/91${b.mobile}?text=${encodeURIComponent(guestText)}`
        : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function guestText(b: Booking, r: Reminder, daysLeft: number) {
  const s = siteSettings;
  return [
    `🙏 Jai Shree Krishna, ${b.fullName}.`,
    `Reminder: your stay at ${s.name.en}, Nashik is ${whenText(r, daysLeft)}.`,
    "",
    `Booking ref: ${b.id}`,
    `Check-in: ${fmtLong(b.checkIn)}${s.timings.checkIn ? ` from ${s.timings.checkIn}` : ""}`,
    `Check-out: ${fmtLong(b.checkOut)} by ${s.timings.checkOut}`,
    b.assignedRooms.length ? `Room: ${roomsLabel(b.assignedRooms)}` : "",
    `• The main gate closes at ${s.timings.gateClosing}.`,
    "• Please bring 2 government ID proofs for every guest.",
    "",
    `Address: ${s.contact.address}`,
    `Phone: ${s.contact.phone}`,
  ]
    .filter((l, i, all) => l !== "" || all[i - 1] !== "")
    .join("\n");
}

export interface ReminderRun {
  skipped?: string;
  checked: number;
  sent: { id: string; kind: string; channels: string }[];
}

async function run(now = new Date()): Promise<ReminderRun> {
  const result: ReminderRun = { checked: 0, sent: [] };
  if (!ownerChannelConfigured() && !guestChannelConfigured()) {
    return { ...result, skipped: "no notification channel configured (CALLMEBOT_APIKEYS / WHATSAPP_CLOUD_* / FAST2SMS_API_KEY)" };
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

  const upcoming = await bookingsWithRooms(db, rows);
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
    // Booked inside this window → the guest already has fresh details; wait for the next one.
    if (istDate(new Date(b.createdAt)) > addDays(b.checkIn, -r.days)) continue;

    // Claim it first so overlapping runs never send twice.
    const claimed = await db.insert(R).values({ bookingId: b.id, kind: r.kind }).onConflictDoNothing().returning();
    if (!claimed.length) continue;

    const gText = guestText(b, r, daysLeft);
    const guestSent =
      b.status === "confirmed"
        ? await notifyGuest({ mobile: b.mobile, text: gText, params: [b.fullName, whenText(r, daysLeft), fmtLong(b.checkIn), b.id] })
        : null;
    const ownerSent = await notifyOwners(ownerText(b, r, daysLeft, gText, guestSent));

    const channels = [ownerSent ? "owner" : "", guestSent ? `guest:${guestSent}` : ""].filter(Boolean).join(",");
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

/** Same as runReminders, but at most once every `minMs` (default 5 minutes). Fire-and-forget. */
export function runRemindersThrottled(minMs = 5 * 60_000): void {
  if (g.__remindersRunning || (g.__remindersLastRun && Date.now() - g.__remindersLastRun < minMs)) return;
  void runReminders();
}
