import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Booking } from "@/types";
import { admin } from "@/lib/booking/store";
import { addDays, nightsBetween, todayIST } from "@/lib/booking/validation";
import { fmtDate } from "@/lib/booking/format";
import { BookingTable } from "@/components/admin/BookingTable";
import { History } from "@/components/admin/History";

export async function generateMetadata({ params }: { params: Promise<{ number: string }> }): Promise<Metadata> {
  return { title: `Room ${(await params).number}` };
}

/** Nights the room was occupied within [from, to). */
function occupiedNights(bookings: Booking[], from: string, to: string): number {
  return bookings
    .filter((b) => b.status === "confirmed" || b.status === "checked-in" || b.status === "checked-out")
    .reduce((sum, b) => {
      const start = b.checkIn > from ? b.checkIn : from;
      const end = b.checkOut < to ? b.checkOut : to;
      return sum + Math.max(0, nightsBetween(start, end));
    }, 0);
}

export default async function RoomHistoryPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const room = await admin.getRoomByNumber(Number(number));
  if (!room) notFound();
  const today = todayIST();
  const [bookings, blocks, history] = await Promise.all([
    admin.roomBookings(room.id),
    admin.listBlocks({ roomId: room.id }),
    admin.history("room", String(room.number)),
  ]);
  const upcoming = bookings.filter((b) => b.checkOut > today).reverse();
  const past = bookings.filter((b) => b.checkOut <= today);
  const periods = [30, 90, 365].map((days) => {
    const n = occupiedNights(bookings, addDays(today, -days), today);
    return { days, n, pct: Math.round((n / days) * 100) };
  });

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Room {room.number}</h1>
          <p>
            {room.type === "bunk" ? `Bunk-bed room · ${room.beds} beds` : "Family room"} · sleeps {room.capacity}
            {room.floor ? ` · ${room.floor}` : ""}
            {room.active ? "" : " · inactive"}
          </p>
        </div>
        <div className="adm-actions">
          <Link href={`/admin/bookings/new?room=${room.number}`} className="abtn abtn-primary">
            Book this room
          </Link>
          <Link href="/admin/rooms" className="abtn">
            All rooms
          </Link>
        </div>
      </div>

      <div className="admin-grid">
        {periods.map((p) => (
          <div key={p.days} className="admin-stat card">
            <span>Last {p.days} days</span>
            <strong>{p.pct}%</strong>
            <small>{p.n} nights occupied</small>
          </div>
        ))}
      </div>

      <section className="adm-panel" aria-labelledby="up-h">
        <h2 id="up-h">Current & upcoming</h2>
        <BookingTable bookings={upcoming} empty="Nothing booked." />
      </section>

      {blocks.length ? (
        <section className="adm-panel" aria-labelledby="blk-h">
          <h2 id="blk-h">Maintenance blocks</h2>
          <ul>
            {blocks.map((b) => (
              <li key={b.id}>
                {fmtDate(b.startDate)} → back {fmtDate(b.endDate)} {b.reason ? `— ${b.reason}` : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="adm-panel" aria-labelledby="past-h">
        <h2 id="past-h">Past stays</h2>
        <BookingTable bookings={past} empty="No past stays recorded." />
      </section>

      <section className="adm-panel" aria-labelledby="hist-h">
        <h2 id="hist-h">Room changes</h2>
        <History entries={history} />
      </section>
    </>
  );
}
