import Link from "next/link";
import type { Metadata } from "next";
import { BOOKING_STATUSES } from "@/types";
import { bookings, messages, rooms } from "@/lib/booking/store";
import {
  getAnnouncements,
  getFacilities,
  getGallery,
  getMandir,
  getShahStores,
  getSiteSettings,
} from "@/lib/cms";
import { getPaymentProvider } from "@/lib/payments";
import { Value } from "@/components/ui/Primitives";
import { STATUS_LABELS } from "@/lib/booking/format";
import { BookingTable } from "@/components/admin/BookingTable";

// The layout's "%s · Admin" template only applies to child segments, so this page sets it in full.
export const metadata: Metadata = { title: { absolute: "Overview · Admin" } };

const TABS = [
  ["overview", "Overview"],
  ["messages", "Messages"],
  ["content", "Content"],
] as const;

/**
 * Admin overview: booking counts, latest bookings, contact messages and a read-only view of
 * the content files. Bookings and rooms are managed under /admin/bookings and /admin/rooms.
 */
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "overview" } = await searchParams;
  const [allBookings, allMessages, settings, units, facilities, gallery, mandir, store, announcements] = await Promise.all([
    bookings.list(),
    messages.list(),
    getSiteSettings(),
    rooms.list(),
    getFacilities({ includeUnconfirmed: true }),
    getGallery(),
    getMandir(),
    getShahStores(),
    getAnnouncements(),
  ]);
  const counts = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, allBookings.filter((b) => b.status === s).length]));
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
              <Link key={s} href={`/admin/bookings?status=${s}`} className="admin-stat card">
                <span className={`status status-${s}`}>{STATUS_LABELS[s]}</span>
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

        {tab === "overview" ? (
          <section className="admin-section">
            <div className="admin-section-head">
              <h2>Latest bookings</h2>
              <Link href="/admin/bookings">All bookings →</Link>
            </div>
            <BookingTable bookings={allBookings.slice(0, 8)} empty="No booking requests yet." />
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
