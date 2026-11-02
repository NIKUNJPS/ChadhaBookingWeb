import Link from "next/link";
import type { Metadata } from "next";
import { BOOKING_STATUSES, type BookingStatus } from "@/types";
import { admin } from "@/lib/booking/store";
import { STATUS_LABELS } from "@/lib/booking/format";
import { BookingTable } from "@/components/admin/BookingTable";
import { StatusLegend } from "@/components/admin/Status";

export const metadata: Metadata = { title: "Bookings" };

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = BOOKING_STATUSES.includes(status as BookingStatus) ? (status as BookingStatus) : undefined;
  const list = await admin.listBookings(filter ? { status: [filter] } : {});

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>{filter === "requested" ? "Web requests" : "Bookings"}</h1>
          <p>{list.length} {filter ? STATUS_LABELS[filter].toLowerCase() : "in total"}</p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/bookings/new" className="abtn abtn-primary">
            + New booking
          </Link>
        </div>
      </div>
      <nav className="admin-filter" aria-label="Filter by status" style={{ marginBottom: 14 }}>
        <Link href="/admin/bookings" aria-current={!filter ? "page" : undefined}>
          All
        </Link>
        {BOOKING_STATUSES.map((s) => (
          <Link key={s} href={`/admin/bookings?status=${s}`} aria-current={filter === s ? "page" : undefined}>
            {STATUS_LABELS[s]}
          </Link>
        ))}
      </nav>
      <StatusLegend />
      <BookingTable bookings={list} empty={filter === "requested" ? "No new web requests." : "No bookings yet."} />
    </>
  );
}
