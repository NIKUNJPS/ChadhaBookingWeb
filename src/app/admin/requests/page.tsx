import Link from "next/link";
import type { Metadata } from "next";
import { admin } from "@/lib/booking/store";
import { todayIST } from "@/lib/booking/validation";
import { RequestCard } from "@/components/admin/RequestCard";

export const metadata: Metadata = { title: "Web requests" };

/** Inbox of booking requests from the public /book form, soonest check-in first. */
export default async function RequestsPage() {
  const today = todayIST();
  const [requests, settings] = await Promise.all([admin.listBookings({ status: ["requested"] }), admin.getSettings()]);
  requests.sort((a, b) => a.checkIn.localeCompare(b.checkIn) || a.createdAt.localeCompare(b.createdAt));
  const availability = await Promise.all(requests.map((b) => admin.availability(b.checkIn, b.checkOut, b.id)));

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Web requests</h1>
          <p>
            {requests.length ? `${requests.length} waiting, soonest check-in first.` : "Nothing waiting."} Tick rooms and confirm, or
            reject.
          </p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/bookings?status=cancelled" className="abtn abtn-sm">
            Rejected / cancelled
          </Link>
        </div>
      </div>
      {requests.length === 0 ? (
        <p className="adm-panel adm-empty">No new requests from the website.</p>
      ) : (
        requests.map((b, i) => (
          <RequestCard key={b.id} booking={b} availability={availability[i]!} perBed={settings.bunkPerBed} today={today} />
        ))
      )}
    </>
  );
}
