"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Booking } from "@/types";
import type { RoomAvailability } from "@/lib/booking/admin-repository";
import { roomValue } from "@/lib/booking/admin-validation";
import { fmtDay, fmtStamp, nights, plural } from "@/lib/booking/format";
import { changeStatusAction, confirmRequestAction, type ActionResult } from "@/app/admin/bookings/actions";
import { ConfirmSubmit } from "./Buttons";

/** One web request with live availability for its dates: tick rooms → Assign & confirm, or Reject. */
export function RequestCard({
  booking: b,
  availability,
  perBed,
  today,
}: {
  booking: Booking;
  availability: RoomAvailability[];
  perBed: boolean;
  today: string;
}) {
  const [picked, setPicked] = useState<string[]>(b.assignedRooms.map(roomValue));
  const [confirmState, confirm] = useActionState<ActionResult, FormData>(confirmRequestAction, { ok: true });
  const [rejectState, reject] = useActionState<ActionResult, FormData>(changeStatusAction, { ok: true });
  const n = nights(b);
  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  const options = availability.flatMap((a) => {
    const out: { value: string; title: string; sub: string; capacity: number }[] = [];
    if (a.free) {
      out.push({
        value: roomValue({ roomId: a.room.id, bed: 0 }),
        title: `Room ${a.room.number}`,
        sub: `${a.room.type === "bunk" ? "Bunk" : "Family"} · sleeps ${a.room.capacity}`,
        capacity: a.room.capacity,
      });
    }
    if (perBed && a.room.type === "bunk") {
      for (const bed of a.freeBeds) {
        out.push({ value: roomValue({ roomId: a.room.id, bed }), title: `Room ${a.room.number} · bed ${bed}`, sub: "Bunk bed", capacity: 1 });
      }
    }
    return out;
  });
  const capacity = options.filter((o) => picked.includes(o.value)).reduce((s, o) => s + o.capacity, 0);
  const unavailable = availability.filter((a) => !a.free && !(perBed && a.freeBeds.length));
  const titleId = `req-${b.id}`;
  const error = (!confirmState.ok && confirmState.message) || (!rejectState.ok && rejectState.message);

  return (
    <article className="adm-panel req" aria-labelledby={titleId}>
      <div className="req-info">
        <h2 id={titleId}>
          <Link href={`/admin/bookings/${b.id}`}>{b.fullName}</Link>
        </h2>
        <p className="req-dates">
          {fmtDay(b.checkIn)} → {fmtDay(b.checkOut)} · {plural(n, "night")}
        </p>
        {b.checkIn < today ? (
          <p className="adm-alert adm-alert-error" style={{ margin: "6px 0" }}>
            Check-in date has passed — reject it or edit the dates.
          </p>
        ) : null}
        <dl className="adm-dl">
          <dt>Guests</dt>
          <dd>
            {b.guests} · asked for {plural(b.rooms, "room")}
          </dd>
          <dt>Mobile</dt>
          <dd>
            <a href={`tel:+91${b.mobile}`}>+91 {b.mobile}</a> ·{" "}
            <a href={`https://wa.me/91${b.mobile}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </dd>
          {b.email ? (
            <>
              <dt>Email</dt>
              <dd>{b.email}</dd>
            </>
          ) : null}
          {b.specialRequest ? (
            <>
              <dt>Request</dt>
              <dd style={{ whiteSpace: "pre-wrap" }}>{b.specialRequest}</dd>
            </>
          ) : null}
          <dt>Received</dt>
          <dd>
            {fmtStamp(b.createdAt)} · {b.id}
          </dd>
        </dl>
      </div>

      <div className="req-avail">
        <form action={confirm}>
          <input type="hidden" name="id" value={b.id} />
          {picked.map((v) => (
            <input key={v} type="hidden" name="rooms" value={v} />
          ))}
          <fieldset>
            <legend className="cal-day-h" style={{ marginTop: 0 }}>
              Free for these dates ({options.length})
            </legend>
            {options.length ? (
              <div className="adm-rooms">
                {options.map((o) => (
                  <label key={o.value} className="adm-room">
                    <input type="checkbox" checked={picked.includes(o.value)} onChange={() => toggle(o.value)} />
                    <span>
                      <strong>{o.title}</strong>
                      <small>{o.sub}</small>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="field-error">No room is free for every night of this stay.</p>
            )}
          </fieldset>
          <p className="adm-calc" aria-live="polite">
            {picked.length ? (
              <>
                {plural(picked.length, "place")} ticked · sleeps {capacity}
                {capacity < b.guests ? <span>— fewer places than guests</span> : null}
              </>
            ) : (
              <span>Tick the room(s) to give this guest.</span>
            )}
          </p>
          {unavailable.length ? (
            <details>
              <summary className="field-hint" style={{ cursor: "pointer" }}>
                Not available ({unavailable.length})
              </summary>
              <ul className="adm-unavail">
                {unavailable.map((a) => (
                  <li key={a.room.id}>
                    <strong>Room {a.room.number}</strong> — {a.reason}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          <div className="adm-actions" style={{ marginTop: 12 }}>
            <ConfirmSubmit className="abtn abtn-primary">Assign & confirm</ConfirmSubmit>
            <Link href={`/admin/bookings/${b.id}/edit`} className="abtn">
              Edit
            </Link>
          </div>
        </form>
        <form action={reject} style={{ marginTop: 8 }}>
          <input type="hidden" name="id" value={b.id} />
          <ConfirmSubmit
            name="status"
            value="cancelled"
            className="abtn abtn-danger abtn-sm"
            confirm={`Reject the request from ${b.fullName}? It is kept as Cancelled and can be reinstated.`}
          >
            Reject request
          </ConfirmSubmit>
        </form>
        {error ? (
          <p role="alert" className="adm-alert adm-alert-error" style={{ marginTop: 10 }}>
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
