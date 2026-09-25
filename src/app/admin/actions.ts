"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { BOOKING_STATUSES, type BookingStatus } from "@/types";
import { bookings } from "@/lib/booking/store";
import { isAdminAuthorized } from "@/lib/admin-auth";

/** Server action: update a booking's status. Only reachable behind the /admin basic-auth proxy. */
export async function updateBookingStatus(formData: FormData) {
  // Defence in depth: server actions POST to the page URL, which the proxy protects — verify anyway.
  if (!isAdminAuthorized((await headers()).get("authorization"))) throw new Error("Unauthorized");

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as BookingStatus;
  const room = formData.get("assignedRoom");
  if (!id || !BOOKING_STATUSES.includes(status)) throw new Error("Invalid update");
  await bookings.updateStatus(id, status, typeof room === "string" ? room : undefined);
  revalidatePath("/admin");
}
