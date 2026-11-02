"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { BOOKING_SOURCES, BOOKING_STATUSES } from "@/types";
import type { AdminBookingInput } from "@/lib/booking/admin-validation";
import { parseRoomValue, roomValue } from "@/lib/booking/admin-validation";
import { ID_PROOF_TYPES, inr, PAYMENT_MODES, plural, SOURCE_LABELS, STATUS_LABELS } from "@/lib/booking/format";
import { nightsBetween } from "@/lib/booking/validation";
import type { AdminSettings, RoomAvailability } from "@/lib/booking/admin-repository";
import { availabilityAction, saveBookingAction, type BookingFormState } from "@/app/admin/bookings/actions";

export type BookingFormValues = Record<Exclude<keyof AdminBookingInput, "rooms">, string>;
type Key = keyof BookingFormValues;

const isIso = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export function BookingForm({
  bookingId,
  initial,
  initialRooms,
}: {
  bookingId?: string;
  initial: BookingFormValues;
  /** Room values ("roomId" or "roomId:bed") already assigned. */
  initialRooms: string[];
}) {
  const [v, setV] = useState(initial);
  const [rooms, setRooms] = useState<string[]>(initialRooms);
  const [avail, setAvail] = useState<{ rooms: RoomAvailability[]; settings: AdminSettings } | null>(null);
  const [loading, setLoading] = useState(false);
  const [state, formAction, pending] = useActionState<BookingFormState, FormData>(saveBookingAction, {});
  const alertRef = useRef<HTMLDivElement>(null);
  const request = useRef(0);

  const datesValid = isIso(v.checkIn) && isIso(v.checkOut) && v.checkOut > v.checkIn;
  const n = datesValid ? nightsBetween(v.checkIn, v.checkOut) : null;

  useEffect(() => {
    if (!datesValid) {
      setAvail(null);
      return;
    }
    const id = ++request.current;
    setLoading(true);
    availabilityAction(v.checkIn, v.checkOut, bookingId)
      .then((res) => {
        if (id === request.current) setAvail(res);
      })
      .catch(() => {
        if (id === request.current) setAvail(null);
      })
      .finally(() => {
        if (id === request.current) setLoading(false);
      });
  }, [v.checkIn, v.checkOut, datesValid, bookingId]);

  useEffect(() => {
    if (state.message) alertRef.current?.focus();
  }, [state]);

  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((prev) => ({ ...prev, [k]: e.target.value }));
  const err = (k: keyof AdminBookingInput) => state.errors?.[k];
  const toggleRoom = (value: string) =>
    setRooms((prev) => (prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]));

  const field = (k: Key, label: string, input: React.ReactElement, opts: { hint?: string; optional?: boolean; span?: boolean } = {}) => (
    <div className={`field${opts.span ? " span-2" : ""}`}>
      <label htmlFor={`bf-${k}`}>
        {label} {opts.optional ? <span className="optional">(optional)</span> : null}
      </label>
      {input}
      {opts.hint ? (
        <p className="field-hint" id={`bf-${k}-hint`}>
          {opts.hint}
        </p>
      ) : null}
      {err(k) ? (
        <p className="field-error" id={`bf-${k}-err`}>
          {err(k)}
        </p>
      ) : null}
    </div>
  );
  const attrs = (k: Key) => ({
    id: `bf-${k}`,
    name: k,
    value: v[k],
    onChange: set(k),
    className: "input",
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `bf-${k}-err` : undefined,
  });

  // Room picker data
  const selected = rooms.map((r) => parseRoomValue(r)).filter((r) => r !== null);
  const perBed = avail?.settings.bunkPerBed ?? false;
  const capacity = selected.reduce((sum, r) => {
    const room = avail?.rooms.find((a) => a.room.id === r.roomId)?.room;
    return sum + (r.bed > 0 ? 1 : (room?.capacity ?? 0));
  }, 0);
  const amount = Number(v.amount) || 0;
  const advance = Number(v.advance) || 0;

  return (
    <form action={formAction} className="adm-form" noValidate>
      {bookingId ? <input type="hidden" name="id" value={bookingId} /> : null}
      {rooms.map((r) => (
        <input key={r} type="hidden" name="rooms" value={r} />
      ))}

      {state.message ? (
        <div ref={alertRef} tabIndex={-1} role="alert" className="adm-alert adm-alert-error">
          {state.message}
        </div>
      ) : null}

      <fieldset>
        <legend>Stay</legend>
        <div className="form-grid">
          {field("checkIn", "Check-in date", <input type="date" required {...attrs("checkIn")} />)}
          {field("checkOut", "Check-out date", <input type="date" required min={v.checkIn || undefined} {...attrs("checkOut")} />, {
            hint: "Check-out is 10:00 AM — the room is free for a new arrival that day.",
          })}
          {field("guests", "Number of guests", <input type="number" min={1} inputMode="numeric" required {...attrs("guests")} />)}
        </div>
        <p className="adm-calc" aria-live="polite">
          {n ? (
            <>
              {plural(n, "night")} <span>({v.checkIn} → {v.checkOut})</span>
            </>
          ) : (
            <span>Choose both dates to see nights and free rooms.</span>
          )}
        </p>
      </fieldset>

      <fieldset aria-describedby={err("rooms") ? "bf-rooms-err" : undefined}>
        <legend>Room{perBed ? "s / beds" : "s"}</legend>
        {err("rooms") ? (
          <p className="field-error" id="bf-rooms-err" style={{ marginBottom: 10 }}>
            {err("rooms")}
          </p>
        ) : null}
        {!datesValid ? (
          <p className="field-hint">Choose the dates first — only rooms free for every night are offered.</p>
        ) : !avail ? (
          <p className="field-hint">{loading ? "Checking availability…" : "Could not load availability."}</p>
        ) : (
          <>
            <div className="adm-rooms" role="group" aria-label="Free rooms">
              {avail.rooms.flatMap((a) => {
                const options: { value: string; title: string; sub: string; ok: boolean }[] = [];
                const whole = roomValue({ roomId: a.room.id, bed: 0 });
                if (a.free || rooms.includes(whole)) {
                  options.push({
                    value: whole,
                    title: `Room ${a.room.number}`,
                    sub: a.free
                      ? `${a.room.type === "bunk" ? `Bunk · ${a.room.beds} beds` : "Family"} · sleeps ${a.room.capacity}${a.room.floor ? ` · ${a.room.floor}` : ""}`
                      : `Not free: ${a.reason}`,
                    ok: a.free,
                  });
                }
                if (perBed && a.room.type === "bunk") {
                  for (let bed = 1; bed <= a.room.beds; bed++) {
                    const value = roomValue({ roomId: a.room.id, bed });
                    const free = a.freeBeds.includes(bed);
                    if (free || rooms.includes(value))
                      options.push({ value, title: `Room ${a.room.number} · bed ${bed}`, sub: free ? "Bunk bed" : "Not free", ok: free });
                  }
                }
                return options.map((o) => (
                  <label key={o.value} className={`adm-room${o.ok ? "" : " is-conflict"}`}>
                    <input type="checkbox" checked={rooms.includes(o.value)} onChange={() => toggleRoom(o.value)} />
                    <span>
                      <strong>{o.title}</strong>
                      <small>{o.sub}</small>
                    </span>
                  </label>
                ));
              })}
            </div>
            <p className="adm-calc" aria-live="polite">
              {selected.length ? (
                <>
                  {plural(selected.length, selected.some((r) => r.bed > 0) ? "place" : "room")} selected · sleeps {capacity}
                  {Number(v.guests) > capacity ? <span>— fewer places than guests ({v.guests})</span> : null}
                </>
              ) : (
                <span>No room selected{v.status === "requested" ? " (fine for a request)" : ""}.</span>
              )}
            </p>
            {avail.rooms.some((a) => !a.free && !(perBed && a.freeBeds.length)) ? (
              <details>
                <summary className="field-hint" style={{ cursor: "pointer", marginTop: 10 }}>
                  Not available for these dates
                </summary>
                <ul className="adm-unavail">
                  {avail.rooms
                    .filter((a) => !a.free && !(perBed && a.freeBeds.length))
                    .map((a) => (
                      <li key={a.room.id}>
                        <strong>Room {a.room.number}</strong> — {a.reason}
                      </li>
                    ))}
                </ul>
              </details>
            ) : null}
          </>
        )}
      </fieldset>

      <fieldset>
        <legend>Guest</legend>
        <div className="form-grid">
          {field("fullName", "Guest name", <input type="text" autoComplete="off" required {...attrs("fullName")} />, { span: true })}
          {field("mobile", "Mobile", <input type="tel" inputMode="tel" autoComplete="off" required {...attrs("mobile")} />)}
          {field("altMobile", "Alternate phone", <input type="tel" inputMode="tel" autoComplete="off" {...attrs("altMobile")} />, { optional: true })}
          {field("email", "Email", <input type="email" autoComplete="off" {...attrs("email")} />, { optional: true, span: true })}
        </div>
      </fieldset>

      <fieldset>
        <legend>ID proofs</legend>
        <p className="field-hint" style={{ marginBottom: 12 }}>
          Policy: two government ID proofs are required at check-in.
        </p>
        <div className="form-grid">
          {field(
            "idProofType",
            "ID proof 1 — type",
            <select {...attrs("idProofType")}>
              <option value="">— select —</option>
              {ID_PROOF_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>,
          )}
          {field("idProofNumber", "ID proof 1 — number", <input type="text" autoComplete="off" {...attrs("idProofNumber")} />)}
          {field(
            "idProof2Type",
            "ID proof 2 — type",
            <select {...attrs("idProof2Type")}>
              <option value="">— select —</option>
              {ID_PROOF_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>,
          )}
          {field("idProof2Number", "ID proof 2 — number", <input type="text" autoComplete="off" {...attrs("idProof2Number")} />)}
        </div>
      </fieldset>

      <fieldset>
        <legend>Payment</legend>
        <div className="form-grid">
          {field("amount", "Amount (₹)", <input type="number" min={0} step={1} inputMode="numeric" {...attrs("amount")} />)}
          {field("advance", "Advance paid (₹)", <input type="number" min={0} step={1} inputMode="numeric" {...attrs("advance")} />)}
          {field(
            "paymentMode",
            "Payment mode",
            <select {...attrs("paymentMode")}>
              <option value="">— not paid yet —</option>
              {PAYMENT_MODES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>,
          )}
        </div>
        <p className="adm-calc" aria-live="polite">
          Balance: {inr(Math.max(0, amount - advance))}
          {n && amount ? <span>({inr(Math.round(amount / n))} per night)</span> : null}
        </p>
      </fieldset>

      <fieldset>
        <legend>Status & notes</legend>
        <div className="form-grid">
          {field(
            "status",
            "Status",
            <select {...attrs("status")}>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>,
          )}
          {field(
            "source",
            "Source",
            <select {...attrs("source")}>
              {BOOKING_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABELS[s]}
                </option>
              ))}
            </select>,
          )}
          {field("specialRequest", "Guest's request", <textarea rows={2} {...attrs("specialRequest")} />, { optional: true, span: true })}
          {field("notes", "Internal notes", <textarea rows={3} {...attrs("notes")} />, {
            optional: true,
            span: true,
            hint: "Only visible in the admin.",
          })}
        </div>
      </fieldset>

      <div className="adm-form-actions">
        <button type="submit" className="abtn abtn-primary" disabled={pending}>
          {pending ? "Saving…" : bookingId ? "Save changes" : "Create booking"}
        </button>
        <Link href={bookingId ? `/admin/bookings/${bookingId}` : "/admin/bookings"} className="abtn">
          Cancel
        </Link>
      </div>
    </form>
  );
}
