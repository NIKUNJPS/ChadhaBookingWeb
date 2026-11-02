import Link from "next/link";
import type { Booking } from "@/types";
import { balance, fmtDay, inr, maskId, nights, roomsLabel } from "@/lib/booking/format";
import { StatusBadge } from "./Status";

/** Booking list (ID numbers masked). Becomes stacked cards on phones. */
export function BookingTable({ bookings, empty = "No bookings." }: { bookings: Booking[]; empty?: string }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table stack">
        <thead>
          <tr>
            <th scope="col">Booking</th>
            <th scope="col">Guest</th>
            <th scope="col">Stay</th>
            <th scope="col">Room</th>
            <th scope="col">Guests</th>
            <th scope="col">ID</th>
            <th scope="col">Balance</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} className={b.status === "cancelled" || b.status === "no-show" ? "is-muted" : undefined}>
              <td data-label="Booking">
                <Link href={`/admin/bookings/${b.id}`}>{b.id}</Link>
              </td>
              <td data-label="Guest">
                {b.fullName}
                <small>+91 {b.mobile}</small>
              </td>
              <td data-label="Stay">
                {fmtDay(b.checkIn)} → {fmtDay(b.checkOut)}
                <small>
                  {nights(b)} night{nights(b) === 1 ? "" : "s"}
                </small>
              </td>
              <td data-label="Room">{roomsLabel(b.assignedRooms)}</td>
              <td data-label="Guests">{b.guests}</td>
              <td data-label="ID">{maskId(b.idProofNumber)}</td>
              <td data-label="Balance">{b.amount ? inr(balance(b)) : "—"}</td>
              <td data-label="Status">
                <StatusBadge status={b.status} />
              </td>
            </tr>
          ))}
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={8} className="adm-empty" data-label="">
                {empty}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
