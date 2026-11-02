/**
 * Validation for bookings created/edited in the admin. Same style as validation.ts (no
 * dependencies, field-level messages) and safe to use in the browser.
 * Unlike the public form, past dates are allowed (recording walk-ins, correcting history).
 */
import { BOOKING_SOURCES, BOOKING_STATUSES, type BookingSource, type BookingStatus, type RoomRequest } from "@/types";
import { normaliseMobile, isEmail, nightsBetween, type FieldErrors } from "./validation";

export const ADMIN_LIMITS = { maxGuests: 200, maxNights: 120, maxAmount: 10_000_000 } as const;

export interface AdminBookingInput {
  fullName: string;
  mobile: string;
  altMobile: string;
  email: string;
  guests: number;
  idProofType: string;
  idProofNumber: string;
  idProof2Type: string;
  idProof2Number: string;
  checkIn: string;
  checkOut: string;
  rooms: RoomRequest[];
  source: BookingSource;
  status: BookingStatus;
  amount: number;
  advance: number;
  paymentMode: string;
  notes: string;
  specialRequest: string;
}

/** Room checkbox values are "roomId" or "roomId:bed". */
export function parseRoomValue(v: string): RoomRequest | null {
  const m = /^(\d+)(?::(\d+))?$/.exec(v.trim());
  return m ? { roomId: Number(m[1]), bed: m[2] ? Number(m[2]) : 0 } : null;
}

export const roomValue = (r: RoomRequest) => (r.bed ? `${r.roomId}:${r.bed}` : String(r.roomId));

const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Statuses that need a room assigned. */
const NEEDS_ROOM: readonly BookingStatus[] = ["confirmed", "checked-in", "checked-out"];

export function validateAdminBooking(
  raw: Partial<Record<Exclude<keyof AdminBookingInput, "rooms">, unknown>> & { rooms?: unknown },
): { ok: true; data: AdminBookingInput } | { ok: false; errors: FieldErrors<AdminBookingInput> } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const int = (v: unknown) => (typeof v === "number" ? v : s(v) === "" ? 0 : Number(s(v)));
  const roomValues = Array.isArray(raw.rooms) ? raw.rooms : [];

  const source = s(raw.source) as BookingSource;
  const status = s(raw.status) as BookingStatus;
  const data: AdminBookingInput = {
    fullName: s(raw.fullName).slice(0, 120),
    mobile: s(raw.mobile),
    altMobile: s(raw.altMobile),
    email: s(raw.email).slice(0, 160),
    guests: int(raw.guests),
    idProofType: s(raw.idProofType).slice(0, 40),
    idProofNumber: s(raw.idProofNumber).slice(0, 40),
    idProof2Type: s(raw.idProof2Type).slice(0, 40),
    idProof2Number: s(raw.idProof2Number).slice(0, 40),
    checkIn: s(raw.checkIn),
    checkOut: s(raw.checkOut),
    rooms: roomValues.map((v) => parseRoomValue(String(v))).filter((r): r is RoomRequest => r !== null),
    source: BOOKING_SOURCES.includes(source) ? source : "phone",
    status: BOOKING_STATUSES.includes(status) ? status : "confirmed",
    amount: int(raw.amount),
    advance: int(raw.advance),
    paymentMode: s(raw.paymentMode).slice(0, 30),
    notes: s(raw.notes).slice(0, 2000),
    specialRequest: s(raw.specialRequest).slice(0, 1000),
  };
  data.rooms = data.rooms.filter((r, i, all) => all.findIndex((o) => o.roomId === r.roomId && o.bed === r.bed) === i);

  const errors: FieldErrors<AdminBookingInput> = {};

  if (data.fullName.length < 2) errors.fullName = "Enter the guest's name.";

  const mobile = normaliseMobile(data.mobile);
  if (!mobile) errors.mobile = "Enter a valid 10-digit mobile number.";
  else data.mobile = mobile;

  if (data.altMobile) {
    const alt = normaliseMobile(data.altMobile);
    if (!alt) errors.altMobile = "Enter a valid 10-digit number or leave it empty.";
    else data.altMobile = alt;
  }

  if (data.email && !isEmail(data.email)) errors.email = "Enter a valid email address or leave it empty.";

  if (!Number.isInteger(data.guests) || data.guests < 1) errors.guests = "Enter the number of guests.";
  else if (data.guests > ADMIN_LIMITS.maxGuests) errors.guests = `At most ${ADMIN_LIMITS.maxGuests} guests per booking.`;

  if (!isIsoDate(data.checkIn)) errors.checkIn = "Choose the check-in date.";
  if (!isIsoDate(data.checkOut)) errors.checkOut = "Choose the check-out date.";
  else if (!errors.checkIn && data.checkOut <= data.checkIn) errors.checkOut = "Check-out must be after check-in.";
  else if (!errors.checkIn && nightsBetween(data.checkIn, data.checkOut) > ADMIN_LIMITS.maxNights)
    errors.checkOut = `A booking can be at most ${ADMIN_LIMITS.maxNights} nights.`;

  if (NEEDS_ROOM.includes(data.status) && data.rooms.length === 0) errors.rooms = "Select at least one room for this status.";

  if (data.status === "checked-in") {
    if (!data.idProofType || !data.idProofNumber) errors.idProofNumber = "Record the first ID proof before check-in.";
    if (!data.idProof2Type || !data.idProof2Number) errors.idProof2Number = "Two ID proofs are required at check-in.";
  }
  if (data.idProofNumber && !data.idProofType) errors.idProofType = "Choose the ID type.";
  if (data.idProof2Number && !data.idProof2Type) errors.idProof2Type = "Choose the ID type.";

  if (!Number.isInteger(data.amount) || data.amount < 0 || data.amount > ADMIN_LIMITS.maxAmount)
    errors.amount = "Enter the amount in whole rupees.";
  if (!Number.isInteger(data.advance) || data.advance < 0) errors.advance = "Enter the advance in whole rupees.";
  else if (!errors.amount && data.advance > data.amount) errors.advance = "Advance cannot be more than the amount.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
