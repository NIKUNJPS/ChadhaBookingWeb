/**
 * Display helpers for the admin (safe to use in client components).
 * Dates are "YYYY-MM-DD" stay dates and are formatted in UTC so they never shift a day.
 */
import type { AssignedRoom, Booking, BookingSource, BookingStatus } from "@/types";
import { nightsBetween } from "./validation";

export const STATUS_LABELS: Record<BookingStatus, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  "checked-in": "Checked-in",
  "checked-out": "Checked-out",
  cancelled: "Cancelled",
  "no-show": "No-show",
};

export const SOURCE_LABELS: Record<BookingSource, string> = {
  website: "Website",
  phone: "Phone",
  "walk-in": "Walk-in",
  offline: "Offline",
};

export const PAYMENT_MODES = [
  ["cash", "Cash"],
  ["upi", "UPI"],
  ["card", "Card"],
  ["bank-transfer", "Bank transfer"],
  ["other", "Other"],
] as const;

export const ID_PROOF_TYPES = ["Aadhaar Card", "PAN Card", "Voter ID", "Passport", "Driving Licence", "Other"] as const;

const utc = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** 5 Nov 2026 */
export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(utc(iso));

/** Tue, 5 Nov */
export const fmtDay = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(utc(iso));

/** Tuesday, 5 November 2026 */
export const fmtLong = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(utc(iso));

/** A timestamp shown in India time, e.g. 3 Nov 2026, 4:05 pm */
export const fmtStamp = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const nights = (b: Pick<Booking, "checkIn" | "checkOut">) => nightsBetween(b.checkIn, b.checkOut);

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** ID numbers are shown in full only on the booking detail page. */
export function maskId(value: string): string {
  const v = value.replace(/\s+/g, "");
  if (!v) return "—";
  return `•••• ${v.slice(-4)}`;
}

export function roomLabel(r: Pick<AssignedRoom, "roomNumber" | "bed">): string {
  return r.bed > 0 ? `${r.roomNumber} (bed ${r.bed})` : String(r.roomNumber);
}

export function roomsLabel(rooms: AssignedRoom[]): string {
  return rooms.length ? rooms.map(roomLabel).join(", ") : "—";
}

export const balance = (b: Pick<Booking, "amount" | "advance">) => Math.max(0, b.amount - b.advance);

/**
 * wa.me link with a prefilled confirmation message for the guest. Opens WhatsApp — nothing
 * is sent automatically.
 */
export function whatsappConfirmationUrl(
  b: Booking,
  site: { name: string; address: string; checkOut: string; gateClosing: string; phone: string },
): string {
  const n = nights(b);
  const lines = [
    `🙏 Jai Shree Krishna, ${b.fullName}.`,
    `Your stay at ${site.name} is confirmed.`,
    "",
    `Booking ref: ${b.id}`,
    `Check-in: ${fmtLong(b.checkIn)}`,
    `Check-out: ${fmtLong(b.checkOut)} by ${site.checkOut} (${plural(n, "night")})`,
    `Room: ${roomsLabel(b.assignedRooms)}`,
    `Guests: ${b.guests}`,
    b.amount > 0 ? `Amount: ${inr(b.amount)}${b.advance ? ` · Advance paid: ${inr(b.advance)} · Balance: ${inr(balance(b))}` : ""}` : "",
    "",
    `• The main gate closes at ${site.gateClosing}.`,
    "• Please bring 2 government ID proofs for every guest (Aadhaar, PAN, Voter ID, Passport or Driving Licence).",
    "",
    `Address: ${site.address}`,
    `Phone: ${site.phone}`,
  ].filter((l, i, all) => l !== "" || all[i - 1] !== "");
  return `https://wa.me/91${b.mobile}?text=${encodeURIComponent(lines.join("\n"))}`;
}
