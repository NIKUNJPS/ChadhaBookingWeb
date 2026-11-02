import Link from "next/link";
import type { Metadata } from "next";
import { admin } from "@/lib/booking/store";
import { addDays, todayIST } from "@/lib/booking/validation";
import { fmtDate } from "@/lib/booking/format";
import { OCCUPYING_STATUSES } from "@/lib/booking/occupancy";
import { StatusLegend } from "@/components/admin/Status";
import { Timeline } from "@/components/admin/Timeline";

export const metadata: Metadata = { title: "Timeline" };

const SPANS = [7, 14, 30] as const;
type Span = (typeof SPANS)[number];

/** Tape chart: rooms × nights. ?start=YYYY-MM-DD&days=7|14|30 */
export default async function TimelinePage({ searchParams }: { searchParams: Promise<{ start?: string; days?: string }> }) {
  const sp = await searchParams;
  const today = todayIST();
  const days: Span = SPANS.find((n) => String(n) === sp.days) ?? 14;
  // Default to yesterday so this morning's 10:00 AM departures are on screen.
  const start = sp.start && /^\d{4}-\d{2}-\d{2}$/.test(sp.start) ? sp.start : addDays(today, -1);
  const end = addDays(start, days);

  const [rooms, bookings, blocks] = await Promise.all([
    admin.listRooms(),
    admin.bookingsBetween(addDays(start, -1), end, { status: OCCUPYING_STATUSES }),
    admin.listBlocks({ from: addDays(start, -1), to: end }),
  ]);
  const link = (s: string, d: number = days) => `/admin/timeline?start=${s}&days=${d}`;

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Timeline</h1>
          <p>
            {fmtDate(start)} – {fmtDate(addDays(end, -1))}. Drag a booking to change its dates or room; click an empty day to book.
          </p>
        </div>
        <div className="adm-actions">
          <Link className="abtn abtn-sm" href={link(addDays(start, -days))} aria-label={`Previous ${days} days`}>
            ‹ Prev
          </Link>
          <Link className="abtn abtn-sm" href={link(addDays(today, -1))}>
            Today
          </Link>
          <Link className="abtn abtn-sm" href={link(addDays(start, days))} aria-label={`Next ${days} days`}>
            Next ›
          </Link>
          <nav className="admin-filter" aria-label="Days shown">
            {SPANS.map((n) => (
              <Link key={n} href={link(start, n)} aria-current={n === days ? "page" : undefined}>
                {n} days
              </Link>
            ))}
          </nav>
          <form method="get" className="adm-actions">
            <input type="hidden" name="days" value={days} />
            <label htmlFor="tl-start" className="sr-only">
              Start date
            </label>
            <input id="tl-start" type="date" name="start" defaultValue={start} className="input cal-month-input" />
            <button className="abtn abtn-sm" type="submit">
              Go
            </button>
          </form>
        </div>
      </div>

      <StatusLegend withBlocked />

      <Timeline
        start={start}
        days={days}
        today={today}
        rooms={rooms.map(({ id, number, type, capacity, active }) => ({ id, number, type, capacity, active }))}
        bookings={bookings.map((b) => ({
          id: b.id,
          fullName: b.fullName,
          status: b.status,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          guests: b.guests,
          rooms: b.assignedRooms.map(({ roomId, bed }) => ({ roomId, bed })),
        }))}
        blocks={blocks.map(({ id, roomId, startDate, endDate, reason }) => ({ id, roomId, startDate, endDate, reason }))}
      />
    </>
  );
}
