import Link from "next/link";
import type { Metadata } from "next";
import { BOOKING_STATUSES } from "@/types";
import { bookings, messages, rooms } from "@/lib/booking/store";
import {
  getAnnouncements,
  getFacilities,
  getGallery,
  getMandir,
  getRoomTypes,
  getShahStores,
  getSiteSettings,
} from "@/lib/cms";
import { getPaymentProvider } from "@/lib/payments";
import { Value } from "@/components/ui/Primitives";
import { updateBookingStatus } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS = [
  ["overview", "Overview"],
  ["bookings", "Bookings"],
  ["rooms", "Rooms & Availability"],
  ["guests", "Guests"],
  ["messages", "Messages"],
  ["content", "Content"],
] as const;

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));

/**
 * Admin dashboard (phase 1).
 * • Bookings: live data with status workflow Pending → Confirmed → Checked-in → Checked-out / Cancelled.
 * • Rooms, gallery, mandir, store, contact & announcements: read-only view of the content files,
 *   showing exactly which fields a future editing UI / CMS will manage.
 */
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string }> }) {
  const { tab = "overview", status: statusFilter } = await searchParams;
  const [allBookings, allMessages, settings, roomTypes, units, facilities, gallery, mandir, store, announcements] = await Promise.all([
    bookings.list(),
    messages.list(),
    getSiteSettings(),
    getRoomTypes(),
    rooms.list(),
    getFacilities({ includeUnconfirmed: true }),
    getGallery(),
    getMandir(),
    getShahStores(),
    getAnnouncements(),
  ]);
  const counts = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, allBookings.filter((b) => b.status === s).length]));
  const list = statusFilter ? allBookings.filter((b) => b.status === statusFilter) : allBookings;
  const payment = getPaymentProvider();

  return (
    <div className="page-plain admin">
      <div className="container">
        <header className="admin-head">
          <div>
            <p className="eyebrow" style={{ justifyContent: "flex-start" }}>Admin dashboard</p>
            <h1 className="section-title">{settings.name.short}</h1>
          </div>
          <p className="admin-note">Payments: {payment.enabled ? payment.id : "disabled (booking requests only)"}</p>
        </header>

        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map(([key, label]) => (
            <Link key={key} href={`/admin?tab=${key}`} aria-current={tab === key ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        {tab === "overview" ? (
          <section className="admin-grid">
            <div className="admin-stat card">
              <span>Total requests</span>
              <strong>{allBookings.length}</strong>
            </div>
            {BOOKING_STATUSES.map((s) => (
              <Link key={s} href={`/admin?tab=bookings&status=${s}`} className="admin-stat card">
                <span className={`status status-${s}`}>{s}</span>
                <strong>{counts[s]}</strong>
              </Link>
            ))}
            <div className="admin-stat card">
              <span>Rooms</span>
              <strong>{units.length}</strong>
            </div>
            <div className="admin-stat card">
              <span>Messages</span>
              <strong>{allMessages.length}</strong>
            </div>
          </section>
        ) : null}

        {tab === "bookings" || tab === "overview" ? (
          <section className="admin-section">
            <div className="admin-section-head">
              <h2>{tab === "overview" ? "Latest booking requests" : "Bookings"}</h2>
              {tab === "bookings" ? (
                <div className="admin-filter">
                  <Link href="/admin?tab=bookings" aria-current={!statusFilter ? "page" : undefined}>All</Link>
                  {BOOKING_STATUSES.map((s) => (
                    <Link key={s} href={`/admin?tab=bookings&status=${s}`} aria-current={statusFilter === s ? "page" : undefined}>
                      {s}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Guest name</th>
                    <th>Mobile</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Guests</th>
                    <th>Room</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(tab === "overview" ? list.slice(0, 8) : list).map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.id}</strong>
                        <small>{new Date(b.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</small>
                      </td>
                      <td>
                        {b.fullName}
                        {b.specialRequest ? <small title={b.specialRequest}>“{b.specialRequest.slice(0, 40)}{b.specialRequest.length > 40 ? "…" : ""}”</small> : null}
                      </td>
                      <td>
                        <a href={`tel:+91${b.mobile}`}>+91 {b.mobile}</a>
                        {b.email ? <small>{b.email}</small> : null}
                      </td>
                      <td>{fmtDate(b.checkIn)}</td>
                      <td>{fmtDate(b.checkOut)}</td>
                      <td>
                        {b.guests} / {b.rooms} rm
                      </td>
                      <td colSpan={2}>
                        <form action={updateBookingStatus} className="admin-status-form">
                          <input type="hidden" name="id" value={b.id} />
                          <select name="assignedRoom" defaultValue={b.assignedRooms[0] ? String(b.assignedRooms[0].roomNumber) : ""} aria-label={`Assign room for ${b.id}`}>
                            <option value="">— room —</option>
                            {units.map((u) => (
                              <option key={u.id} value={u.number}>
                                {u.number}
                              </option>
                            ))}
                          </select>
                          <select name="status" defaultValue={b.status} aria-label={`Status for ${b.id}`} className={`status-select status-${b.status}`}>
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button type="submit">Save</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                  {list.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="admin-empty">
                        No booking requests yet.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === "rooms" ? (
          <section className="admin-section">
            <h2>Room categories</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Count</th>
                    <th>Capacity</th>
                    <th>Images</th>
                    <th>Amenities</th>
                  </tr>
                </thead>
                <tbody>
                  {roomTypes.map((r) => (
                    <tr key={r.slug}>
                      <td>
                        <strong>{r.name.en}</strong>
                        <small>/rooms/{r.slug}</small>
                      </td>
                      <td>{r.count ?? "—"}</td>
                      <td><Value v={r.capacity} /></td>
                      <td>{r.images.length}</td>
                      <td>{r.amenities.map((a) => a.label).join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Room inventory & availability</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Room number</th>
                    <th>Room type</th>
                    <th>Floor</th>
                    <th>Capacity</th>
                    <th>Status</th>
                    <th>Current booking</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((u) => {
                    const current = allBookings.find(
                      (b) => b.assignedRooms.some((r) => r.roomId === u.id) && (b.status === "confirmed" || b.status === "checked-in"),
                    );
                    return (
                      <tr key={u.id}>
                        <td>{u.number}</td>
                        <td>{u.type === "bunk" ? `Bunk beds (${u.beds})` : "Family room"}</td>
                        <td>{u.floor || "—"}</td>
                        <td>{u.capacity}</td>
                        <td>
                          <span className={`status status-${current ? current.status : u.active ? "available" : "blocked"}`}>
                            {current ? current.status : u.active ? "available" : "inactive"}
                          </span>
                        </td>
                        <td>{current ? `${current.id} · ${current.fullName}` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === "guests" ? (
          <section className="admin-section">
            <h2>Guests</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Requests</th>
                    <th>Last stay</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(
                    allBookings.reduce<Record<string, { name: string; mobile: string; email: string; n: number; last: string }>>((acc, b) => {
                      const g = (acc[b.mobile] ??= { name: b.fullName, mobile: b.mobile, email: b.email, n: 0, last: b.checkIn });
                      g.n += 1;
                      if (b.checkIn > g.last) g.last = b.checkIn;
                      return acc;
                    }, {}),
                  ).map((g) => (
                    <tr key={g.mobile}>
                      <td>{g.name}</td>
                      <td>+91 {g.mobile}</td>
                      <td>{g.n}</td>
                      <td>{fmtDate(g.last)}</td>
                    </tr>
                  ))}
                  {allBookings.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="admin-empty">No guests yet.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === "messages" ? (
          <section className="admin-section">
            <h2>Contact messages</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Received</th>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Topic</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {allMessages.map((m) => (
                    <tr key={m.id}>
                      <td>{new Date(m.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                      <td>
                        {m.name}
                        {m.email ? <small>{m.email}</small> : null}
                      </td>
                      <td>+91 {m.mobile}</td>
                      <td>{m.topic ?? "General"}</td>
                      <td style={{ whiteSpace: "pre-wrap" }}>{m.message}</td>
                    </tr>
                  ))}
                  {allMessages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="admin-empty">No messages yet.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === "content" ? (
          <section className="admin-section admin-content">
            <p className="admin-note">
              Content is currently edited in <code>src/content/*.ts</code>. The fields below are what the future editing UI will manage.
            </p>
            <div className="admin-cards">
              <div className="card">
                <h3>Contact details</h3>
                <dl>
                  <dt>Phone</dt>
                  <dd>{settings.contact.phone}{settings.contact.altPhone ? `, ${settings.contact.altPhone}` : ""}</dd>
                  <dt>Notifications to</dt>
                  <dd>{settings.contact.notifyNumbers.map((n) => `+${n}`).join(", ")}</dd>
                  <dt>WhatsApp</dt>
                  <dd><Value v={settings.contact.whatsapp || "[not set]"} /></dd>
                  <dt>Address</dt>
                  <dd><Value v={settings.contact.address} /></dd>
                  <dt>Map embed</dt>
                  <dd>{settings.contact.mapEmbedUrl ? "set" : <Value v="[not set]" />}</dd>
                </dl>
              </div>
              <div className="card">
                <h3>Guest timings</h3>
                <dl>
                  <dt>Check-in</dt>
                  <dd>{settings.timings.checkIn ?? <Value v="[not set]" />}</dd>
                  <dt>Check-out</dt>
                  <dd>{settings.timings.checkOut}</dd>
                  <dt>Gate closing</dt>
                  <dd>{settings.timings.gateClosing}</dd>
                </dl>
              </div>
              <div className="card">
                <h3>Mandir information & timings</h3>
                <dl>
                  <dt>Darshan</dt>
                  <dd><Value v={mandir.darshanTimings} /></dd>
                  <dt>Aarti</dt>
                  <dd><Value v={mandir.aartiTimings} /></dd>
                  <dt>Special events</dt>
                  <dd><Value v={mandir.specialEvents} /></dd>
                </dl>
              </div>
              <div className="card">
                <h3>Shah Stores</h3>
                <dl>
                  <dt>Timings</dt>
                  <dd><Value v={store.timings} /></dd>
                  <dt>Phone</dt>
                  <dd><Value v={store.phone} /></dd>
                  <dt>Categories</dt>
                  <dd>{store.categories.map((c) => c.title).join(", ")}</dd>
                </dl>
              </div>
              <div className="card">
                <h3>Announcements</h3>
                <ul>
                  {announcements.map((a) => (
                    <li key={a.id}>
                      <span className={`status ${a.active ? "status-confirmed" : "status-cancelled"}`}>{a.active ? "active" : "off"}</span> {a.kind}: <Value v={a.message} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card">
                <h3>Facilities</h3>
                <ul>
                  {facilities.map((f) => (
                    <li key={f.key}>
                      <span className={`status ${f.confirmed ? "status-confirmed" : "status-pending"}`}>{f.confirmed ? "shown" : "hidden"}</span> {f.title}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card">
                <h3>Gallery</h3>
                <p>
                  {gallery.items.length} photographs in {gallery.categories.length} categories.
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
