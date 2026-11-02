import type { Metadata } from "next";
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

export const metadata: Metadata = { title: "Site content" };

/** Read-only view of the content files (src/content/*.ts) that a future editing UI will manage. */
export default async function ContentPage() {
  const [settings, facilities, gallery, mandir, store, announcements] = await Promise.all([
    getSiteSettings(),
    getFacilities({ includeUnconfirmed: true }),
    getGallery(),
    getMandir(),
    getShahStores(),
    getAnnouncements(),
  ]);
  const payment = getPaymentProvider();

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Site content</h1>
          <p>
            Edited in <code>src/content/*.ts</code> for now. Payments: {payment.enabled ? payment.id : "disabled (booking requests only)"}.
          </p>
        </div>
      </div>
      <section className="admin-content">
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
    </>
  );
}
