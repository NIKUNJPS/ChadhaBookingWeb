import Link from "next/link";
import type { Metadata } from "next";
import type { Booking } from "@/types";
import { admin } from "@/lib/booking/store";
import { getSiteSettings } from "@/lib/cms";
import { addDays, todayIST } from "@/lib/booking/validation";
import { balance, fmtLong, inr, maskId, nights, roomsLabel } from "@/lib/booking/format";
import { isOfflineMark } from "@/lib/booking/occupancy";
import { StatusBadge } from "@/components/admin/Status";
import { PrintButton } from "@/components/admin/Buttons";

export const metadata: Metadata = { title: "Arrivals & departures" };

function DayTable({ rows, kind }: { rows: Booking[]; kind: "arrivals" | "departures" }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table stack">
        <thead>
          <tr>
            <th scope="col">Room</th>
            <th scope="col">Guest</th>
            <th scope="col">Mobile</th>
            <th scope="col">Guests</th>
            <th scope="col">{kind === "arrivals" ? "Nights" : "Arrived"}</th>
            <th scope="col">ID 1</th>
            <th scope="col">Balance</th>
            <th scope="col">Status</th>
            <th scope="col" className="print-only">
              ✓
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td data-label="Room">
                <strong>{roomsLabel(b.assignedRooms)}</strong>
              </td>
              <td data-label="Guest">
                <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
                <small>{b.id}</small>
              </td>
              <td data-label="Mobile">
                <a href={`tel:+91${b.mobile}`}>{b.mobile}</a>
              </td>
              <td data-label="Guests">{b.guests}</td>
              <td data-label={kind === "arrivals" ? "Nights" : "Arrived"}>{kind === "arrivals" ? nights(b) : b.checkIn}</td>
              <td data-label="ID 1">{maskId(b.idProofNumber)}</td>
              <td data-label="Balance">{b.amount ? inr(balance(b)) : "—"}</td>
              <td data-label="Status">
                <StatusBadge status={b.status} />
              </td>
              <td className="print-only" data-label="">
                ☐
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={9} className="adm-empty" data-label="">
                None.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

/** Printable list of a day's arrivals and 10:00 AM departures. */
export default async function ArrivalsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date: raw } = await searchParams;
  const date = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : todayIST();
  const [arrivals, around, settings] = await Promise.all([
    admin.arrivalsOn(date),
    admin.bookingsBetween(addDays(date, -1), date, { status: ["confirmed", "checked-in", "checked-out"] }),
    getSiteSettings(),
  ]);
  const active = arrivals.filter((b) => b.status !== "no-show" && !isOfflineMark(b));
  const departures = around.filter((b) => b.checkOut === date && !isOfflineMark(b));

  return (
    <>
      <p className="print-only">
        <strong>{settings.name.en}</strong>
      </p>
      <div className="adm-head">
        <div>
          <h1>{fmtLong(date)}</h1>
          <p>
            {active.length} arriving · {departures.length} leaving by {settings.timings.checkOut}
          </p>
        </div>
        <form className="adm-actions no-print" method="get">
          <label htmlFor="arr-date" className="sr-only">
            Date
          </label>
          <input id="arr-date" type="date" name="date" defaultValue={date} className="input" style={{ minHeight: 44, width: "auto" }} />
          <button className="abtn" type="submit">
            Show
          </button>
          <Link className="abtn" href={`/admin/arrivals?date=${addDays(date, 1)}`}>
            Next day
          </Link>
          <PrintButton />
        </form>
      </div>

      <section className="adm-panel" aria-labelledby="arr-h">
        <h2 id="arr-h">Arrivals</h2>
        <DayTable rows={active} kind="arrivals" />
      </section>
      <section className="adm-panel" aria-labelledby="dep-h">
        <h2 id="dep-h">Departures (check-out {settings.timings.checkOut})</h2>
        <DayTable rows={departures} kind="departures" />
      </section>
    </>
  );
}
