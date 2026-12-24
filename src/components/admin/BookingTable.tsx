import Link from "next/link";
import type { Booking } from "@/types";
import { balance, fmtDay, inr, maskId, nights, roomsLabel } from "@/lib/booking/format";
import type { SortKey } from "@/lib/booking/filters";
import { StatusBadge } from "./Status";

export interface TableSort {
  key: SortKey;
  dir: "asc" | "desc";
  /** Link that sorts by `key` (toggling direction when it is already the sort key). */
  href: (key: SortKey) => string;
}

function Th({ label, k, sort }: { label: string; k?: SortKey; sort?: TableSort }) {
  if (!k || !sort) return <th scope="col">{label}</th>;
  const active = sort.key === k;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
      <Link href={sort.href(k)} className="adm-sort">
        {label}
        <span aria-hidden="true">{active ? (sort.dir === "asc" ? " ▲" : " ▼") : " ↕"}</span>
      </Link>
    </th>
  );
}

/** Booking list (ID numbers masked). Becomes stacked cards on phones. */
export function BookingTable({ bookings, empty = "No bookings.", sort }: { bookings: Booking[]; empty?: string; sort?: TableSort }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table stack">
        <thead>
          <tr>
            <Th label="Booking" k="created" sort={sort} />
            <Th label="Guest" k="name" sort={sort} />
            <Th label="Stay" k="checkIn" sort={sort} />
            <Th label="Room" />
            <Th label="Guests" />
            <Th label="ID" />
            <Th label="Balance" k="balance" sort={sort} />
            <Th label="Status" />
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
                {b.mobile ? <small>+91 {b.mobile}</small> : null}
              </td>
              <td data-label="Stay">
                {fmtDay(b.checkIn)} → {fmtDay(b.checkOut)}
                <small>
                  {nights(b)} night{nights(b) === 1 ? "" : "s"}
                </small>
              </td>
              <td data-label="Room">{roomsLabel(b.assignedRooms)}</td>
              <td data-label="Guests">{b.guests || "—"}</td>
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
