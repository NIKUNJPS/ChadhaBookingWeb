import type { Metadata } from "next";
import { BookingForm } from "@/components/admin/BookingForm";
import { admin } from "@/lib/booking/store";
import { addDays, todayIST } from "@/lib/booking/validation";
import { emptyFormValues } from "../form-values";

export const metadata: Metadata = { title: "New booking" };

const iso = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

/** New booking. Prefill from the calendar/timeline: ?checkIn=2026-11-05&checkOut=…&room=7 */
export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkIn?: string; checkOut?: string; room?: string; source?: string }>;
}) {
  const sp = await searchParams;
  const checkIn = iso(sp.checkIn) ?? todayIST();
  const checkOut = iso(sp.checkOut) && sp.checkOut! > checkIn ? sp.checkOut! : addDays(checkIn, 1);
  const room = sp.room ? await admin.getRoomByNumber(Number(sp.room)) : null;

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>New booking</h1>
          <p>For phone and walk-in guests. Web requests arrive by themselves under Web requests.</p>
        </div>
      </div>
      <BookingForm
        initial={emptyFormValues({ checkIn, checkOut, source: sp.source === "walk-in" ? "walk-in" : "phone" })}
        initialRooms={room ? [String(room.id)] : []}
      />
    </>
  );
}
