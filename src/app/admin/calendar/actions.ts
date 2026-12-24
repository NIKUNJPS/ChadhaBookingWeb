"use server";

import { revalidatePath } from "next/cache";
import { admin, BookingConflictError } from "@/lib/booking/store";
import { adminActor } from "@/lib/admin-actor";
import type { ActionResult } from "@/app/admin/bookings/actions";

export type OfflineInput = { booked: true; roomId: number; date: string } | { booked: false; bookingId: string };

/** The "Offline" tick in the day panel: book the room for one night, or free it again. */
export async function setOfflineAction(input: OfflineInput): Promise<ActionResult> {
  const actor = await adminActor();
  try {
    if (input.booked) {
      if (!Number.isInteger(input.roomId) || !/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date)))
        return { ok: false, message: "Invalid room or date." };
      await admin.bookOffline(input.roomId, input.date, actor);
    } else {
      await admin.cancelOffline(String(input.bookingId), actor);
    }
  } catch (err) {
    if (err instanceof BookingConflictError) {
      revalidatePath("/admin", "layout"); // someone else changed the room — show what's there now
      return { ok: false, message: err.message };
    }
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}
