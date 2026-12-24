import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { admin } from "@/lib/booking/store";
import { getSiteSettings } from "@/lib/cms";
import {
  balance,
  fmtDate,
  fmtLong,
  fmtStamp,
  inr,
  nights,
  PAYMENT_MODES,
  plural,
  roomsLabel,
  SOURCE_LABELS,
  whatsappConfirmationUrl,
} from "@/lib/booking/format";
import { StatusBadge } from "@/components/admin/Status";
import { StatusActions } from "@/components/admin/StatusActions";
import { PrintButton } from "@/components/admin/Buttons";
import { History } from "@/components/admin/History";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const [b, history, settings] = await Promise.all([admin.getBooking(id), admin.history("booking", id), getSiteSettings()]);
  if (!b) notFound();

  const n = nights(b);
  const canMessage = Boolean(b.mobile) && b.assignedRooms.length > 0 && (b.status === "confirmed" || b.status === "checked-in");
  const wa = whatsappConfirmationUrl(b, {
    name: settings.name.en,
    address: settings.contact.address,
    checkOut: settings.timings.checkOut,
    gateClosing: settings.timings.gateClosing,
    phone: settings.contact.phone,
  });
  const payMode = PAYMENT_MODES.find(([v]) => v === b.paymentMode)?.[1] ?? (b.paymentMode || "—");

  return (
    <>
      <p className="print-only">
        <strong>{settings.name.en}</strong> — booking slip
      </p>
      {saved ? (
        <p className="adm-alert adm-alert-ok no-print" role="status">
          {saved === "confirmed" ? "Request confirmed. Send the guest the WhatsApp confirmation below." : "Booking saved."}
        </p>
      ) : null}

      <div className="adm-head">
        <div>
          <h1>{b.id}</h1>
          <p>
            <StatusBadge status={b.status} /> · {b.fullName} · {SOURCE_LABELS[b.source]}
          </p>
        </div>
        <div className="adm-actions no-print">
          <Link href={`/admin/bookings/${b.id}/edit`} className="abtn abtn-dark">
            Edit
          </Link>
          {canMessage ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="abtn abtn-wa">
              Send confirmation (WhatsApp)
            </a>
          ) : null}
          <PrintButton />
        </div>
      </div>

      <div className="adm-panel no-print">
        <StatusActions id={b.id} status={b.status} hasRooms={b.assignedRooms.length > 0} />
        {b.status === "requested" && !b.assignedRooms.length ? (
          <p className="field-hint" style={{ marginTop: 10 }}>
            To confirm, <Link href={`/admin/bookings/${b.id}/edit`}>assign a room</Link> first.
          </p>
        ) : null}
      </div>

      <div className="adm-cols">
        <div>
          <section className="adm-panel" aria-labelledby="stay-h">
            <h2 id="stay-h">Stay</h2>
            <dl className="adm-dl">
              <dt>Check-in</dt>
              <dd>{fmtLong(b.checkIn)}</dd>
              <dt>Check-out</dt>
              <dd>
                {fmtLong(b.checkOut)}, by {settings.timings.checkOut}
              </dd>
              <dt>Nights</dt>
              <dd>{n}</dd>
              <dt>Room{b.assignedRooms.length === 1 ? "" : "s"}</dt>
              <dd>{roomsLabel(b.assignedRooms)}</dd>
              <dt>Guests</dt>
              <dd>
                {b.guests || "Not recorded"}
                {b.source === "website" ? ` (asked for ${plural(b.rooms, "room")})` : ""}
              </dd>
            </dl>
          </section>

          <section className="adm-panel" aria-labelledby="guest-h">
            <h2 id="guest-h">Guest</h2>
            <dl className="adm-dl">
              <dt>Name</dt>
              <dd>{b.fullName}</dd>
              <dt>Mobile</dt>
              <dd>
                {b.mobile ? <a href={`tel:+91${b.mobile}`}>+91 {b.mobile}</a> : "Not recorded"}
              </dd>
              {b.altMobile ? (
                <>
                  <dt>Alternate</dt>
                  <dd>
                    <a href={`tel:+91${b.altMobile}`}>+91 {b.altMobile}</a>
                  </dd>
                </>
              ) : null}
              {b.email ? (
                <>
                  <dt>Email</dt>
                  <dd>{b.email}</dd>
                </>
              ) : null}
              <dt>ID proof 1</dt>
              <dd>{b.idProofNumber ? `${b.idProofType}: ${b.idProofNumber}` : "Not recorded"}</dd>
              <dt>ID proof 2</dt>
              <dd>{b.idProof2Number ? `${b.idProof2Type}: ${b.idProof2Number}` : "Not recorded"}</dd>
            </dl>
          </section>

          <section className="adm-panel" aria-labelledby="pay-h">
            <h2 id="pay-h">Payment</h2>
            <dl className="adm-dl">
              <dt>Amount</dt>
              <dd>{inr(b.amount)}</dd>
              <dt>Advance</dt>
              <dd>{inr(b.advance)}</dd>
              <dt>Balance</dt>
              <dd>
                <strong>{inr(balance(b))}</strong>
              </dd>
              <dt>Mode</dt>
              <dd>{payMode}</dd>
            </dl>
          </section>

          {b.specialRequest || b.notes ? (
            <section className="adm-panel" aria-labelledby="notes-h">
              <h2 id="notes-h">Notes</h2>
              <dl className="adm-dl">
                {b.specialRequest ? (
                  <>
                    <dt>Guest request</dt>
                    <dd style={{ whiteSpace: "pre-wrap" }}>{b.specialRequest}</dd>
                  </>
                ) : null}
                {b.notes ? (
                  <>
                    <dt>Internal</dt>
                    <dd style={{ whiteSpace: "pre-wrap" }}>{b.notes}</dd>
                  </>
                ) : null}
              </dl>
            </section>
          ) : null}
        </div>

        <section className="adm-panel no-print" aria-labelledby="hist-h">
          <h2 id="hist-h">History</h2>
          <p className="field-hint" style={{ marginBottom: 8 }}>
            Received {fmtStamp(b.createdAt)} · stay {fmtDate(b.checkIn)} – {fmtDate(b.checkOut)}
          </p>
          <History entries={history} />
        </section>
      </div>

      <p className="print-only">
        Check-out {settings.timings.checkOut} · Gate closes {settings.timings.gateClosing} · Two government ID proofs required for
        every guest · {settings.contact.address} · {settings.contact.phone}
      </p>
    </>
  );
}
