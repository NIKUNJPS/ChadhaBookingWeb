/**
 * Booking & contact validation — shared by the browser form and the API route,
 * so rules stay identical on both sides. No external dependencies.
 */
import type { BookingRequestInput } from "@/types";

export const BOOKING_LIMITS = { maxGuests: 60, maxRooms: 11, maxNights: 30, maxAdvanceDays: 365 } as const;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Today's date in India (YYYY-MM-DD), independent of server timezone. */
export function todayIST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round(
    (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000,
  );
}

const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Accepts Indian mobile numbers: 10 digits starting 6–9, optionally prefixed by +91 / 91 / 0. */
export function normaliseMobile(v: string): string | null {
  const d = v.replace(/[\s\-()]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function validateBooking(
  raw: Partial<Record<keyof BookingRequestInput, unknown>>,
): { ok: true; data: BookingRequestInput } | { ok: false; errors: FieldErrors<BookingRequestInput> } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const n = (v: unknown) => (typeof v === "number" ? v : Number.parseInt(s(v), 10));

  const data: BookingRequestInput = {
    checkIn: s(raw.checkIn),
    checkOut: s(raw.checkOut),
    guests: n(raw.guests),
    rooms: n(raw.rooms),
    roomType: s(raw.roomType) || "guest-room",
    fullName: s(raw.fullName).slice(0, 120),
    mobile: s(raw.mobile),
    email: s(raw.email).slice(0, 160),
    specialRequest: s(raw.specialRequest).slice(0, 1000),
    acknowledgedTimings: raw.acknowledgedTimings === true || raw.acknowledgedTimings === "on" || raw.acknowledgedTimings === "true",
  };

  const errors: FieldErrors<BookingRequestInput> = {};
  const today = todayIST();

  if (!isIsoDate(data.checkIn)) errors.checkIn = "Please select your check-in date.";
  else if (data.checkIn < today) errors.checkIn = "Check-in date cannot be in the past.";
  else if (data.checkIn > addDays(today, BOOKING_LIMITS.maxAdvanceDays))
    errors.checkIn = "Bookings can be requested up to one year in advance.";

  if (!isIsoDate(data.checkOut)) errors.checkOut = "Please select your check-out date.";
  else if (!errors.checkIn && data.checkOut <= data.checkIn)
    errors.checkOut = "Check-out must be after the check-in date.";
  else if (!errors.checkIn && nightsBetween(data.checkIn, data.checkOut) > BOOKING_LIMITS.maxNights)
    errors.checkOut = `For stays longer than ${BOOKING_LIMITS.maxNights} nights, please contact us directly.`;

  if (!Number.isInteger(data.guests) || data.guests < 1) errors.guests = "Please enter the number of guests.";
  else if (data.guests > BOOKING_LIMITS.maxGuests) errors.guests = "For large groups, please contact us directly.";

  if (!Number.isInteger(data.rooms) || data.rooms < 1) errors.rooms = "Please enter the number of rooms.";
  else if (data.rooms > BOOKING_LIMITS.maxRooms) errors.rooms = `The Dharamshala has ${BOOKING_LIMITS.maxRooms} rooms.`;
  else if (!errors.guests && data.rooms > data.guests) errors.rooms = "Number of rooms cannot exceed number of guests.";

  if (data.fullName.length < 2) errors.fullName = "Please enter your full name.";

  const mobile = normaliseMobile(data.mobile);
  if (!mobile) errors.mobile = "Please enter a valid 10-digit mobile number.";
  else data.mobile = mobile;

  if (data.email && !isEmail(data.email)) errors.email = "Please enter a valid email address.";

  if (!data.acknowledgedTimings)
    errors.acknowledgedTimings = "Please confirm that you have noted the check-out and gate closing times.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export const CONTACT_TOPICS = ["Room enquiry", "Religious event / Katha", "Shah Stores — Daan order", "Mandir", "General"] as const;

export interface ContactInput {
  topic: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
}

export function validateContact(
  raw: Partial<Record<keyof ContactInput, unknown>>,
): { ok: true; data: ContactInput } | { ok: false; errors: FieldErrors<ContactInput> } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const topic = s(raw.topic);
  const data: ContactInput = {
    topic: (CONTACT_TOPICS as readonly string[]).includes(topic) ? topic : "General",
    name: s(raw.name).slice(0, 120),
    mobile: s(raw.mobile),
    email: s(raw.email).slice(0, 160),
    message: s(raw.message).slice(0, 2000),
  };
  const errors: FieldErrors<ContactInput> = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  const mobile = normaliseMobile(data.mobile);
  if (!mobile) errors.mobile = "Please enter a valid 10-digit mobile number.";
  else data.mobile = mobile;
  if (data.email && !isEmail(data.email)) errors.email = "Please enter a valid email address.";
  if (data.message.length < 5) errors.message = "Please write a short message.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
