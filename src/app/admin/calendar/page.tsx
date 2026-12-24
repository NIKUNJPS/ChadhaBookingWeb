import Link from "next/link";
import type { Metadata } from "next";
import type { Booking, Room, RoomBlock } from "@/types";
import { admin } from "@/lib/booking/store";
import { getSiteSettings } from "@/lib/cms";
import { addDays, todayIST } from "@/lib/booking/validation";
import { fmtDay, fmtLong, nights as nightsOf, plural, roomsLabel, SOURCE_LABELS, STATUS_LABELS } from "@/lib/booking/format";
import {
  isMonth,
  monthGrid,
  monthLabel,
  OCCUPYING_STATUSES,
  roomNight,
  shiftMonth,
  summarizeNight,
  type NightSummary,
} from "@/lib/booking/occupancy";
import { StatusLegend } from "@/components/admin/Status";
import { CalendarKeys } from "@/components/admin/CalendarKeys";
import { OfflineToggle } from "@/components/admin/OfflineToggle";

export const metadata: Metadata = { title: "Calendar" };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_DOTS = 6;

const href = (month: string, day?: string) => `/admin/calendar?month=${month}${day ? `&day=${day}#day` : ""}`;

function describe(n: NightSummary): string {
  const parts = [`${n.occupied} of ${n.total} rooms occupied`];
  if (n.blocked) parts.push(`${n.blocked} blocked`);
  if (n.arrivals.length) parts.push(plural(n.arrivals.length, "arrival"));
  if (n.departures.length) parts.push(plural(n.departures.length, "departure"));
  return `${fmtLong(n.date)}: ${parts.join(", ")}`;
}

function BookingLine({ b }: { b: Booking }) {
  return (
    <li>
      <span className={`adm-dot st-${b.status}`} aria-hidden="true" />
      <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
      <small>
        {" "}
        · {b.assignedRooms.length ? `Room ${roomsLabel(b.assignedRooms)}` : "no room yet"} · {b.guests} guests · {STATUS_LABELS[b.status]}
      </small>
    </li>
  );
}

function DayPanel({
  night,
  rooms,
  blocks,
  today,
  checkOut,
}: {
  night: NightSummary;
  rooms: Room[];
  blocks: RoomBlock[];
  today: string;
  checkOut: string;
}) {
  const d = night.date;
  const unassigned = night.staying.filter((b) => b.assignedRooms.length === 0);
  return (
    <aside id="day" className="adm-panel cal-day" aria-labelledby="day-h" tabIndex={-1}>
      <h2 id="day-h">
        {fmtLong(d)} {d === today ? <span className="cal-today-tag">Today</span> : null}
      </h2>
      <p className="cal-day-stats">
        <strong>
          {night.occupied}/{night.total}
        </strong>{" "}
        occupied · <strong>{night.free}</strong> free{night.blocked ? ` · ${night.blocked} blocked` : ""}
      </p>
      <div className="adm-actions" style={{ marginBottom: 14 }}>
        <Link className="abtn abtn-primary abtn-sm" href={`/admin/bookings/new?checkIn=${d}&checkOut=${addDays(d, 1)}`}>
          + Booking from this date
        </Link>
        <Link className="abtn abtn-sm" href={`/admin/arrivals?date=${d}`}>
          Arrivals list
        </Link>
      </div>

      <h3 className="cal-day-h">Arriving ({night.arrivals.length})</h3>
      {night.arrivals.length ? (
        <ul className="cal-list">
          {night.arrivals.map((b) => (
            <BookingLine key={b.id} b={b} />
          ))}
        </ul>
      ) : (
        <p className="field-hint">No arrivals.</p>
      )}

      <h3 className="cal-day-h">Leaving by {checkOut} ({night.departures.length})</h3>
      {night.departures.length ? (
        <ul className="cal-list">
          {night.departures.map((b) => (
            <BookingLine key={b.id} b={b} />
          ))}
        </ul>
      ) : (
        <p className="field-hint">No departures.</p>
      )}

      {unassigned.length ? (
        <>
          <h3 className="cal-day-h">Requests without a room ({unassigned.length})</h3>
          <ul className="cal-list">
            {unassigned.map((b) => (
              <BookingLine key={b.id} b={b} />
            ))}
          </ul>
        </>
      ) : null}

      <h3 className="cal-day-h">{d === today ? "Rooms tonight" : "Rooms this night"}</h3>
      <p className="field-hint" style={{ marginBottom: 6 }}>
        Room given to a guest directly? Tick <strong>Offline</strong> and it is booked for this night.
      </p>
      <ul className="cal-rooms">
        {rooms.map((room) => {
          const rn = roomNight(room, d, night.staying, blocks);
          const offline = rn.kind === "booked" ? rn.bookings.find((x) => x.booking.source === "offline")?.booking : undefined;
          const keepAsking = offline && (offline.mobile || nightsOf(offline) > 1 || offline.assignedRooms.length > 1);
          return (
            <li key={room.id} className={`cal-room is-${rn.kind}`}>
              <span className="cal-room-num">{room.number}</span>
              {rn.kind === "booked" ? (
                <span>
                  {rn.bookings.map(({ booking, beds }) => (
                    <span key={booking.id} className="cal-room-bk">
                      <span className={`adm-dot st-${booking.status}`} aria-hidden="true" />
                      <Link href={`/admin/bookings/${booking.id}`}>{booking.fullName}</Link>
                      {beds.some((b) => b > 0) ? <small> · bed {beds.join(", ")}</small> : null}
                      <small>
                        {" "}
                        {booking.source === "offline" ? "" : `· ${SOURCE_LABELS[booking.source]} `}· until {fmtDay(booking.checkOut)}
                      </small>
                    </span>
                  ))}
                </span>
              ) : rn.kind === "blocked" ? (
                <span>
                  <span className="adm-dot st-blocked" aria-hidden="true" /> Blocked{rn.block.reason ? ` — ${rn.block.reason}` : ""}
                </span>
              ) : rn.kind === "inactive" ? (
                <span className="field-hint">Inactive</span>
              ) : (
                <Link href={`/admin/bookings/new?room=${room.number}&checkIn=${d}&checkOut=${addDays(d, 1)}`}>Free — book</Link>
              )}
              {rn.kind === "free" || offline ? (
                <OfflineToggle
                  key={`${room.id}-${d}`}
                  roomId={room.id}
                  roomNumber={room.number}
                  date={d}
                  bookingId={offline?.id}
                  confirmText={
                    keepAsking
                      ? `Cancel the whole offline booking of ${offline.fullName} (room ${roomsLabel(offline.assignedRooms)}, ${fmtDay(offline.checkIn)} – ${fmtDay(offline.checkOut)})?`
                      : undefined
                  }
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

/** Month view: rooms occupied per night, status dots, and a panel for the selected day. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string; day?: string }> }) {
  const sp = await searchParams;
  const today = todayIST();
  const month = isMonth(sp.month) ? sp.month : today.slice(0, 7);
  const grid = monthGrid(month);
  const day = sp.day && sp.day >= grid.start && sp.day < grid.end ? sp.day : today.startsWith(month) ? today : `${month}-01`;

  const [bookings, blocks, rooms, settings] = await Promise.all([
    admin.bookingsBetween(addDays(grid.start, -1), grid.end, { status: OCCUPYING_STATUSES }),
    admin.listBlocks({ from: grid.start, to: grid.end }),
    admin.listRooms(),
    getSiteSettings(),
  ]);
  const nights = new Map(grid.days.map((d) => [d, summarizeNight(d, bookings, blocks, rooms)]));
  const inMonth = grid.days.filter((d) => d.startsWith(month)).map((d) => nights.get(d)!);
  const roomNights = inMonth.reduce((s, n) => s + n.total, 0);
  const pct = roomNights ? Math.round((inMonth.reduce((s, n) => s + n.occupied, 0) / roomNights) * 100) : 0;
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const weeks = Array.from({ length: grid.days.length / 7 }, (_, w) => grid.days.slice(w * 7, w * 7 + 7));

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>{monthLabel(month)}</h1>
          <p>{pct}% of room-nights occupied this month</p>
        </div>
        <div className="adm-actions">
          <Link className="abtn abtn-sm" href={href(prev)} aria-label={`Previous month, ${monthLabel(prev)}`}>
            ‹ Prev
          </Link>
          <Link className="abtn abtn-sm" href={href(today.slice(0, 7), today)}>
            Today
          </Link>
          <Link className="abtn abtn-sm" href={href(next)} aria-label={`Next month, ${monthLabel(next)}`}>
            Next ›
          </Link>
          <form method="get" className="adm-actions">
            <label htmlFor="cal-month" className="sr-only">
              Jump to month
            </label>
            <input id="cal-month" type="month" name="month" defaultValue={month} className="input cal-month-input" />
            <button className="abtn abtn-sm" type="submit">
              Go
            </button>
          </form>
        </div>
      </div>

      <StatusLegend withBlocked />

      <div className="cal-layout">
        <CalendarKeys prevHref={href(prev)} nextHref={href(next)}>
          <table className="cal">
            <caption className="sr-only">
              {monthLabel(month)}. Use the arrow keys to move between days, Page Up and Page Down to change month.
            </caption>
            <thead>
              <tr>
                {WEEKDAYS.map((w) => (
                  <th key={w} scope="col">
                    <abbr title={w}>{w.slice(0, 2)}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]}>
                  {week.map((d) => {
                    const n = nights.get(d)!;
                    const other = !d.startsWith(month);
                    const dots = [
                      ...n.staying.map((b) => ({ key: b.id, st: b.status as string })),
                      ...Array.from({ length: n.blocked }, (_, i) => ({ key: `blk-${i}`, st: "blocked" })),
                    ];
                    const occ = n.total ? n.occupied / n.total : 0;
                    return (
                      <td key={d} className={[other ? "is-other" : "", d === day ? "is-selected" : "", d < today ? "is-past" : ""].join(" ")}>
                        <Link
                          href={href(d.slice(0, 7), d)}
                          data-date={d}
                          tabIndex={d === day ? 0 : -1}
                          aria-label={describe(n)}
                          aria-current={d === today ? "date" : undefined}
                          className="cal-cell"
                          style={{ "--occ": occ.toFixed(2) } as React.CSSProperties}
                        >
                          <span className="cal-num" aria-hidden="true">
                            {Number(d.slice(8))}
                          </span>
                          <span className={`cal-occ${n.free === 0 && n.total ? " is-full" : ""}`} aria-hidden="true">
                            {n.occupied}/{n.total}
                          </span>
                          <span className="cal-dots" aria-hidden="true">
                            {dots.slice(0, MAX_DOTS).map((x) => (
                              <span key={x.key} className={`adm-dot st-${x.st}`} />
                            ))}
                            {dots.length > MAX_DOTS ? <span className="cal-more">+{dots.length - MAX_DOTS}</span> : null}
                          </span>
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CalendarKeys>

        <DayPanel night={nights.get(day)!} rooms={rooms} blocks={blocks} today={today} checkOut={settings.timings.checkOut} />
      </div>
    </>
  );
}
