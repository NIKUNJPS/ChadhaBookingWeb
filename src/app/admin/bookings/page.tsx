import Link from "next/link";
import type { Metadata } from "next";
import { BOOKING_STATUSES } from "@/types";
import { admin } from "@/lib/booking/store";
import { STATUS_LABELS } from "@/lib/booking/format";
import { filterQuery, hasFilters, PAGE_SIZE, parseFilters } from "@/lib/booking/filters";
import { BookingTable } from "@/components/admin/BookingTable";
import { StatusLegend } from "@/components/admin/Status";

export const metadata: Metadata = { title: "Bookings" };

/** Searchable, filterable, sortable bookings list with CSV export of the same selection. */
export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilters(await searchParams);
  const [{ rows, total }, rooms] = await Promise.all([
    admin.searchBookings(f, { limit: PAGE_SIZE, offset: (f.page - 1) * PAGE_SIZE }),
    admin.listRooms(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = total ? (f.page - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(total, f.page * PAGE_SIZE);

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Bookings</h1>
          <p aria-live="polite">
            {total ? `${first}–${last} of ${total}` : "No matches"}
            {hasFilters(f) ? " (filtered)" : ""}
          </p>
        </div>
        <div className="adm-actions">
          <a href={`/admin/bookings/export${filterQuery(f, { page: 1 })}`} className="abtn" download>
            Export CSV
          </a>
          <Link href="/admin/bookings/new" className="abtn abtn-primary">
            + New booking
          </Link>
        </div>
      </div>

      <form method="get" className="adm-panel adm-filters" role="search" aria-label="Search and filter bookings">
        <div className="field adm-filters-q">
          <label htmlFor="bk-q">Search</label>
          <input id="bk-q" name="q" type="search" className="input" defaultValue={f.q} placeholder="Name, phone, CDS-… or room no." />
        </div>
        <div className="field">
          <label htmlFor="bk-status">Status</label>
          <select id="bk-status" name="status" className="input" defaultValue={f.status}>
            <option value="">All</option>
            <option value="active">Active (not cancelled / done)</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="bk-room">Room</label>
          <select id="bk-room" name="room" className="input" defaultValue={f.room ?? ""}>
            <option value="">Any</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.number}>
                Room {r.number}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="bk-from">Staying from</label>
          <input id="bk-from" name="from" type="date" className="input" defaultValue={f.from} />
        </div>
        <div className="field">
          <label htmlFor="bk-to">Staying to</label>
          <input id="bk-to" name="to" type="date" className="input" defaultValue={f.to} />
        </div>
        <div className="field">
          <label htmlFor="bk-sort">Sort by</label>
          <select id="bk-sort" name="sort" className="input" defaultValue={f.sort}>
            <option value="checkIn">Check-in date</option>
            <option value="created">Date received</option>
            <option value="name">Guest name</option>
            <option value="balance">Balance due</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="bk-dir">Order</label>
          <select id="bk-dir" name="dir" className="input" defaultValue={f.dir}>
            <option value="desc">Latest / Z–A</option>
            <option value="asc">Earliest / A–Z</option>
          </select>
        </div>
        <div className="adm-actions adm-filters-actions">
          <button type="submit" className="abtn abtn-dark">
            Apply
          </button>
          {hasFilters(f) ? (
            <Link href="/admin/bookings" className="abtn">
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <StatusLegend />
      <BookingTable
        bookings={rows}
        empty={hasFilters(f) ? "No bookings match these filters." : "No bookings yet."}
        sort={{
          key: f.sort,
          dir: f.dir,
          href: (key) => `/admin/bookings${filterQuery(f, { sort: key, dir: f.sort === key && f.dir === "desc" ? "asc" : "desc", page: 1 })}`,
        }}
      />

      {pages > 1 ? (
        <nav className="adm-actions adm-pager" aria-label="Pages">
          {f.page > 1 ? (
            <Link className="abtn abtn-sm" href={`/admin/bookings${filterQuery(f, { page: f.page - 1 })}`}>
              ‹ Previous
            </Link>
          ) : null}
          <span>
            Page {f.page} of {pages}
          </span>
          {f.page < pages ? (
            <Link className="abtn abtn-sm" href={`/admin/bookings${filterQuery(f, { page: f.page + 1 })}`}>
              Next ›
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
