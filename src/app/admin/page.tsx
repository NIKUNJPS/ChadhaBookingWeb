import Link from "next/link";
import type { Metadata } from "next";
import type { Booking } from "@/types";
import { admin, messages } from "@/lib/booking/store";
import { getSiteSettings } from "@/lib/cms";
import { addDays, todayIST } from "@/lib/booking/validation";
import { balance, fmtDay, fmtLong, inr, plural, roomsLabel } from "@/lib/booking/format";
import { isOfflineMark, roomNight, summarizeNight } from "@/lib/booking/occupancy";
import { StatusBadge } from "@/components/admin/Status";

// The layout's "%s · Admin" template only applies to child segments, so this page sets it in full.
export const metadata: Metadata = { title: { absolute: "Dashboard · Admin" } };

function MiniList({ rows, empty, extra }: { rows: Booking[]; empty: string; extra?: (b: Booking) => React.ReactNode }) {
  if (!rows.length) return <p className="field-hint">{empty}</p>;
  return (
    <ul className="dash-list">
      {rows.map((b) => (
        <li key={b.id}>
          <span className="dash-room">{b.assignedRooms.length ? roomsLabel(b.assignedRooms) : "—"}</span>
          <span className="dash-who">
            <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
            <small>
              {b.guests} guests · <a href={`tel:+91${b.mobile}`}>{b.mobile}</a>
              {extra ? <> · {extra(b)}</> : null}
            </small>
          </span>
          <StatusBadge status={b.status} />
        </li>
      ))}
    </ul>
  );
}

/** Today at a glance: who arrives, who leaves by 10:00 AM, who's in, what's free, what needs attention. */
export default async function DashboardPage() {
  const today = todayIST();
  const tomorrow = addDays(today, 1);
  const [near, active, requests, blocks, rooms, inbox, settings] = await Promise.all([
    admin.bookingsBetween(addDays(today, -1), addDays(today, 2)),
    admin.listBookings({ status: ["confirmed", "checked-in"] }),
    admin.listBookings({ status: ["requested"] }),
    admin.listBlocks({ from: today, to: tomorrow }),
    admin.listRooms(),
    messages.list(),
    getSiteSettings(),
  ]);

  const guests = near.filter((b) => !isOfflineMark(b));
  const arrivals = guests.filter((b) => b.checkIn === today && ["requested", "confirmed", "checked-in"].includes(b.status));
  const arrived = arrivals.filter((b) => b.status === "checked-in").length;
  const departures = guests.filter((b) => b.checkOut === today && ["confirmed", "checked-in", "checked-out"].includes(b.status));
  const toCheckOut = departures.filter((b) => b.status !== "checked-out").length;
  const inHouse = active.filter((b) => b.status === "checked-in" && b.checkIn <= today);
  const inHouseRooms = new Set(inHouse.flatMap((b) => b.assignedRooms.map((r) => r.roomId))).size;
  const tonight = summarizeNight(today, near, blocks, rooms);
  const freeTonight = rooms.filter((r) => roomNight(r, today, tonight.staying, blocks).kind === "free");
  const tomorrowArrivals = guests.filter((b) => b.checkIn === tomorrow && ["requested", "confirmed"].includes(b.status));

  const overdue = active.filter((b) => b.status === "checked-in" && b.checkOut < today);
  const missed = active.filter((b) => b.status === "confirmed" && b.checkIn < today && !isOfflineMark(b));
  const staleRequests = requests.filter((b) => b.checkIn < today);
  const attention = overdue.length + missed.length + staleRequests.length;
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const newMessages = inbox.filter((m) => m.createdAt >= weekAgo).length;

  const tiles = [
    { label: "Arriving today", value: arrivals.length, sub: arrivals.length ? `${arrived} checked in` : "No arrivals", href: `/admin/arrivals?date=${today}` },
    { label: `Leaving by ${settings.timings.checkOut}`, value: departures.length, sub: toCheckOut ? `${toCheckOut} still to check out` : "All done", href: `/admin/arrivals?date=${today}` },
    { label: "In house now", value: inHouseRooms, sub: `${plural(inHouse.length, "booking")} checked in`, href: `/admin/bookings?status=checked-in` },
    { label: "Occupied tonight", value: `${tonight.occupied}/${tonight.total}`, sub: tonight.blocked ? `${tonight.blocked} blocked` : "rooms", href: `/admin/calendar?day=${today}#day` },
    { label: "Free tonight", value: tonight.free, sub: "rooms to offer", href: `/admin/timeline` },
    { label: "Web requests", value: requests.length, sub: requests.length ? "waiting for a reply" : "Inbox clear", href: "/admin/requests", alert: requests.length > 0 },
    { label: "Arriving tomorrow", value: tomorrowArrivals.length, sub: fmtDay(tomorrow), href: `/admin/arrivals?date=${tomorrow}` },
  ];

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Namaste 🙏</h1>
          <p>{fmtLong(today)}</p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/bookings/new?source=walk-in" className="abtn abtn-primary">
            + Walk-in
          </Link>
          <Link href={`/admin/arrivals?date=${today}`} className="abtn">
            Today’s list (print)
          </Link>
        </div>
      </div>

      <div className="admin-grid dash-tiles">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`admin-stat card${t.alert ? " is-alert" : ""}`}>
            <span>{t.label}</span>
            <strong>{t.value}</strong>
            <small>{t.sub}</small>
          </Link>
        ))}
      </div>

      {attention ? (
        <section className="adm-panel dash-attention" aria-labelledby="att-h">
          <h2 id="att-h">Needs attention ({attention})</h2>
          <ul className="dash-list">
            {overdue.map((b) => (
              <li key={b.id}>
                <span className="dash-room">{roomsLabel(b.assignedRooms)}</span>
                <span className="dash-who">
                  <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
                  <small>Still checked in — was due to leave {fmtDay(b.checkOut)}. Check out or extend the stay.</small>
                </span>
                <StatusBadge status={b.status} />
              </li>
            ))}
            {missed.map((b) => (
              <li key={b.id}>
                <span className="dash-room">{roomsLabel(b.assignedRooms)}</span>
                <span className="dash-who">
                  <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
                  <small>Was due {fmtDay(b.checkIn)} — check in, or mark as no-show to free the room.</small>
                </span>
                <StatusBadge status={b.status} />
              </li>
            ))}
            {staleRequests.map((b) => (
              <li key={b.id}>
                <span className="dash-room">—</span>
                <span className="dash-who">
                  <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
                  <small>Web request for {fmtDay(b.checkIn)} was never answered — reject or edit the dates.</small>
                </span>
                <StatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="dash-cols">
        <section className="adm-panel" aria-labelledby="arr-h">
          <h2 id="arr-h">Arriving today</h2>
          <MiniList rows={arrivals} empty="No arrivals today." />
        </section>

        <section className="adm-panel" aria-labelledby="dep-h">
          <h2 id="dep-h">Leaving today by {settings.timings.checkOut}</h2>
          <MiniList rows={departures} empty="No departures today." extra={(b) => (balance(b) ? <strong>{inr(balance(b))} due</strong> : "paid")} />
        </section>

        <section className="adm-panel" aria-labelledby="free-h">
          <h2 id="free-h">Free tonight ({freeTonight.length})</h2>
          {freeTonight.length ? (
            <ul className="dash-chips">
              {freeTonight.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/bookings/new?room=${r.number}&checkIn=${today}&checkOut=${tomorrow}`} aria-label={`Book room ${r.number} tonight`}>
                    {r.number}
                    <small>{r.floor || (r.type === "bunk" ? "Bunk beds" : "Family")}</small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="field-hint">Full tonight.</p>
          )}
        </section>

        <section className="adm-panel" aria-labelledby="tom-h">
          <h2 id="tom-h">Arriving tomorrow</h2>
          <MiniList rows={tomorrowArrivals} empty="No arrivals tomorrow." />
        </section>

        <section className="adm-panel" aria-labelledby="req-h">
          <h2 id="req-h">Web requests</h2>
          <MiniList rows={requests.slice(0, 4)} empty="No requests waiting." extra={(b) => `${fmtDay(b.checkIn)} → ${fmtDay(b.checkOut)}`} />
          {requests.length ? (
            <Link href="/admin/requests" className="abtn abtn-sm" style={{ marginTop: 10 }}>
              Open inbox ({requests.length})
            </Link>
          ) : null}
        </section>

        <section className="adm-panel" aria-labelledby="more-h">
          <h2 id="more-h">More</h2>
          <ul className="dash-links">
            <li>
              <Link href="/admin/messages">Contact messages</Link> <small>{newMessages ? `${newMessages} this week` : `${inbox.length} in total`}</small>
            </li>
            <li>
              <Link href="/admin/reports">Reports</Link> <small>occupancy, bookings, revenue</small>
            </li>
            <li>
              <Link href="/admin/content">Site content</Link> <small>timings, contact details, announcements</small>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
