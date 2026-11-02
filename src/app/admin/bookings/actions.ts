"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BOOKING_STATUSES, type BookingStatus } from "@/types";
import { admin, BookingConflictError, type AdminSettings, type RoomAvailability } from "@/lib/booking/store";
import { parseRoomValue, validateAdminBooking, type AdminBookingInput } from "@/lib/booking/admin-validation";
import type { FieldErrors } from "@/lib/booking/validation";
import { requireAdmin } from "@/lib/admin-session";

export interface BookingFormState {
  message?: string;
  errors?: FieldErrors<AdminBookingInput>;
}

export interface ActionResult {
  ok: boolean;
  message?: string;
}

/** Create (no `id` field) or update a booking from the admin form. */
export async function saveBookingAction(_prev: BookingFormState, fd: FormData): Promise<BookingFormState> {
  const actor = await requireAdmin();
  const id = String(fd.get("id") ?? "") || undefined;
  const raw = Object.fromEntries([...fd.entries()].filter(([k]) => k !== "rooms" && !k.startsWith("$")));
  const result = validateAdminBooking({ ...raw, rooms: fd.getAll("rooms").map(String) });
  if (!result.ok) return { message: "Please correct the highlighted fields.", errors: result.errors };

  let savedId: string;
  try {
    savedId = (await admin.saveBooking(result.data, actor, id)).id;
  } catch (err) {
    if (err instanceof BookingConflictError) return { message: err.message, errors: { rooms: err.message } };
    throw err;
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${savedId}?saved=1`);
}

/** Status buttons on the booking page. */
export async function changeStatusAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const actor = await requireAdmin();
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "") as BookingStatus;
  if (!id || !BOOKING_STATUSES.includes(status)) return { ok: false, message: "Invalid status change." };
  try {
    await admin.setStatus(id, status, actor);
  } catch (err) {
    if (err instanceof BookingConflictError) return { ok: false, message: err.message };
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Live room availability for the booking form's room picker. */
export async function availabilityAction(
  checkIn: string,
  checkOut: string,
  excludeBookingId?: string,
): Promise<{ rooms: RoomAvailability[]; settings: AdminSettings } | null> {
  await requireAdmin();
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(checkIn) || !iso.test(checkOut) || checkOut <= checkIn) return null;
  const [rooms, settings] = await Promise.all([admin.availability(checkIn, checkOut, excludeBookingId), admin.getSettings()]);
  return { rooms, settings };
}

export interface MoveInput {
  id: string;
  checkIn: string;
  checkOut: string;
  /** Room the bar was dragged from (omit for an unassigned request). */
  fromRoomId?: number;
  /** Room it was dropped on (omit when only the dates change). */
  toRoomId?: number;
}

/** Timeline drag / keyboard move. The overlap check runs in the same transaction as the update. */
export async function moveBookingAction(input: MoveInput): Promise<ActionResult> {
  const actor = await requireAdmin();
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const okRoom = (v: number | undefined) => v === undefined || Number.isInteger(v);
  if (!input.id || !iso.test(input.checkIn) || !iso.test(input.checkOut) || input.checkOut <= input.checkIn || !okRoom(input.fromRoomId) || !okRoom(input.toRoomId))
    return { ok: false, message: "Invalid move." };
  try {
    await admin.moveBooking(
      input.id,
      { checkIn: input.checkIn, checkOut: input.checkOut, fromRoomId: input.fromRoomId, toRoomId: input.toRoomId },
      actor,
    );
  } catch (err) {
    if (err instanceof BookingConflictError) return { ok: false, message: err.message };
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Inbox: assign the ticked rooms to a web request and confirm it in one transaction. */
export async function confirmRequestAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const actor = await requireAdmin();
  const id = String(fd.get("id") ?? "");
  const rooms = fd
    .getAll("rooms")
    .map((v) => parseRoomValue(String(v)))
    .filter((r) => r !== null);
  if (!id) return { ok: false, message: "Unknown request." };
  if (!rooms.length) return { ok: false, message: "Tick at least one room." };
  try {
    await admin.assignAndConfirm(id, rooms, actor);
  } catch (err) {
    if (err instanceof BookingConflictError) return { ok: false, message: err.message };
    throw err;
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${id}?saved=confirmed`);
}
