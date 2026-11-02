/**
 * Booking, room & message persistence for the app.
 *
 * Data lives in Postgres (see src/lib/db). The repositories are implemented in
 * `repository.ts`; this module wires them up as server-only singletons.
 */
import "server-only";
import { getPaymentProvider } from "@/lib/payments";
import { getDb } from "@/lib/db/client";
import {
  PgBookingRepository,
  PgMessageRepository,
  PgRoomRepository,
  type BookingRepository,
  type MessageRepository,
  type RoomRepository,
} from "./repository";
import { PgAdminRepository } from "./admin-repository";

export type { RoomAvailability, AdminSettings, RoomUpdate } from "./admin-repository";
export {
  BookingConflictError,
  generateBookingReference,
  type BookingRepository,
  type MessageRepository,
  type RoomRepository,
} from "./repository";

const g = globalThis as unknown as {
  __bookings?: BookingRepository;
  __messages?: MessageRepository;
  __rooms?: RoomRepository;
  __admin?: PgAdminRepository;
};
export const bookings: BookingRepository = (g.__bookings ??= new PgBookingRepository(getDb, getPaymentProvider));
export const messages: MessageRepository = (g.__messages ??= new PgMessageRepository());
export const rooms: RoomRepository = (g.__rooms ??= new PgRoomRepository());
/** Admin-only operations (bookings CRUD, availability, rooms, blocks, audit). */
export const admin: PgAdminRepository = (g.__admin ??= new PgAdminRepository());

/** Best-effort forward of a record to an external webhook (never blocks the guest). */
export async function forwardToWebhook(url: string | undefined, payload: unknown) {
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.warn("[webhook] forward failed", err);
  }
}
