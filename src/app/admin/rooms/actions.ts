"use server";

import { revalidatePath } from "next/cache";
import { admin, BookingConflictError } from "@/lib/booking/store";
import { requireAdmin } from "@/lib/admin-session";
import type { ActionResult } from "@/app/admin/bookings/actions";

const isIso = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const int = (v: FormDataEntryValue | null) => Number(String(v ?? "").trim() || "NaN");

export async function updateRoomAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const actor = await requireAdmin();
  const id = int(fd.get("id"));
  const type = fd.get("type") === "bunk" ? "bunk" : "family";
  const capacity = int(fd.get("capacity"));
  const beds = type === "bunk" ? int(fd.get("beds")) : 0;
  if (!Number.isInteger(id)) return { ok: false, message: "Unknown room." };
  if (!Number.isInteger(capacity) || capacity < 0 || capacity > 100) return { ok: false, message: "Capacity must be 0–100." };
  if (type === "bunk" && (!Number.isInteger(beds) || beds < 1 || beds > 60)) return { ok: false, message: "A bunk room needs 1–60 beds." };
  try {
    await admin.updateRoom(
      id,
      {
        floor: String(fd.get("floor") ?? "").trim().slice(0, 40),
        type,
        capacity,
        beds,
        active: fd.get("active") === "on",
        notes: String(fd.get("notes") ?? "").trim().slice(0, 500),
      },
      actor,
    );
  } catch (err) {
    if (err instanceof BookingConflictError) return { ok: false, message: err.message };
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved." };
}

export async function addBlockAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const actor = await requireAdmin();
  const roomId = int(fd.get("roomId"));
  const startDate = String(fd.get("startDate") ?? "");
  const endDate = String(fd.get("endDate") ?? "");
  if (!Number.isInteger(roomId)) return { ok: false, message: "Choose a room." };
  if (!isIso(startDate) || !isIso(endDate)) return { ok: false, message: "Choose both dates." };
  if (endDate <= startDate) return { ok: false, message: "“Back in service” must be after the start date." };
  try {
    await admin.addBlock({ roomId, startDate, endDate, reason: String(fd.get("reason") ?? "").trim().slice(0, 200) }, actor);
  } catch (err) {
    if (err instanceof BookingConflictError) return { ok: false, message: err.message };
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Room blocked." };
}

export async function removeBlockAction(fd: FormData): Promise<void> {
  const actor = await requireAdmin();
  const id = int(fd.get("id"));
  if (Number.isInteger(id)) await admin.removeBlock(id, actor);
  revalidatePath("/admin", "layout");
}

export async function setBunkPerBedAction(fd: FormData): Promise<void> {
  const actor = await requireAdmin();
  await admin.setSetting("bunkPerBed", fd.get("bunkPerBed") === "on", actor);
  revalidatePath("/admin", "layout");
}
