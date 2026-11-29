"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BookingRequestInput } from "@/types";
import {
  BOOKING_LIMITS,
  addDays,
  nightsBetween,
  todayIST,
  validateBooking,
  type FieldErrors,
} from "@/lib/booking/validation";
import { Icon } from "@/components/ui/Icon";
import { Lotus } from "@/components/ui/Motifs";

type Errors = FieldErrors<BookingRequestInput>;

interface Props {
  roomTypes: { slug: string; name: string }[];
  checkOutTime: string;
  gateClosingTime: string;
  /** Dharamshala WhatsApp numbers (country code + number, digits only). */
  whatsappNumbers: string[];
  phones: string[];
}

const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
const fmtPhone = (n: string) => `+91 ${n.slice(2, 7)} ${n.slice(7)}`;

const fmt = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${iso}T00:00:00Z`),
      )
    : "—";

function Stepper({
  id,
  value,
  min,
  max,
  onChange,
  invalid,
  describedBy,
  label,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  invalid?: boolean;
  describedBy?: string;
  label: string;
}) {
  return (
    <div className="stepper">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
        −
      </button>
      <input
        id={id}
        name={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(Number.parseInt(e.target.value, 10))}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <button type="button" onClick={() => onChange(Math.min(max, (value || 0) + 1))} disabled={value >= max} aria-label={`Increase ${label}`}>
        +
      </button>
    </div>
  );
}

export function BookingForm({ roomTypes, checkOutTime, gateClosingTime, whatsappNumbers, phones }: Props) {
  const params = useSearchParams();
  const today = useMemo(() => todayIST(), []);
  const initialRoom = roomTypes.find((r) => r.slug === params.get("room"))?.slug ?? roomTypes[0]?.slug ?? "guest-room";

  const [form, setForm] = useState<BookingRequestInput>({
    checkIn: "",
    checkOut: "",
    guests: 2,
    rooms: 1,
    roomType: initialRoom,
    fullName: "",
    mobile: "",
    email: "",
    specialRequest: "",
    acknowledgedTimings: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState<{ id: string; notified: boolean } | null>(null);
  const [website, setWebsite] = useState(""); // honeypot
  const successRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setForm((f) => ({ ...f, roomType: initialRoom }));
  }, [initialRoom]);

  const set = <K extends keyof BookingRequestInput>(key: K, value: BookingRequestInput[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "checkIn" && typeof value === "string" && value && (!f.checkOut || f.checkOut <= value)) {
        next.checkOut = addDays(value, 1);
      }
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const nights = form.checkIn && form.checkOut && form.checkOut > form.checkIn ? nightsBetween(form.checkIn, form.checkOut) : 0;

  const errProps = (key: keyof BookingRequestInput) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const Err = ({ k }: { k: keyof BookingRequestInput }) =>
    errors[k] ? (
      <p className="field-error" id={`${k}-error`}>
        {errors[k]}
      </p>
    ) : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const check = validateBooking(form);
    if (!check.ok) {
      setErrors(check.errors);
      const firstKey = Object.keys(check.errors)[0];
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus());
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...check.data, website }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.message || "We could not send your request. Please try again.");
      }
      setResult({ id: json.booking.id, notified: !!json.notified });
      setStatus("success");
      requestAnimationFrame(() => {
        successRef.current?.focus();
        successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success" && result) {
    const roomName = roomTypes.find((r) => r.slug === form.roomType)?.name ?? form.roomType;
    const waText = [
      "🙏 Namaste, I have sent a booking request.",
      `Ref: ${result.id}`,
      `Name: ${form.fullName}`,
      `Mobile: +91 ${form.mobile}`,
      `Check-in: ${fmt(form.checkIn)}`,
      `Check-out: ${fmt(form.checkOut)} (${nights} night${nights === 1 ? "" : "s"})`,
      `Guests: ${form.guests} | Rooms: ${form.rooms}`,
      form.specialRequest ? `Request: ${form.specialRequest}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const waHref = (n: string) => `https://wa.me/${n}?text=${encodeURIComponent(waText)}`;
    return (
      <div className="booking-success card" ref={successRef} tabIndex={-1} role="status" aria-live="polite">
        <Lotus size={72} className="booking-success-lotus" />
        <p className="eyebrow" style={{ justifyContent: "center" }}>
          <span>Request received</span>
          <span className="eyebrow-sep" aria-hidden="true">✦</span>
          <span lang="hi" className="hi">अनुरोध प्राप्त हुआ</span>
        </p>
        <h2 className="booking-success-title">Your booking request has been received.</h2>
        <p className="booking-success-text">
          Thank you, {form.fullName.split(" ")[0]}. The Dharamshala will review your request and contact you on <strong>+91 {form.mobile}</strong> to confirm availability.
        </p>
        <div className={`wa-handoff ${result.notified ? "is-notified" : ""}`}>
          {result.notified ? (
            <p className="wa-handoff-status">
              <Icon name="check" size={18} /> Your request has been sent to the Dharamshala.
            </p>
          ) : (
            <p className="wa-handoff-status">
              <strong>One last step:</strong> tap below to send your request to the Dharamshala on WhatsApp.
            </p>
          )}
          <span className="wa-to">To {fmtPhone(whatsappNumbers[0])}</span>
          <a className="btn btn-whatsapp btn-lg" href={waHref(whatsappNumbers[0])} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" size={22} /> Send on WhatsApp
          </a>
          {whatsappNumbers[1] ? (
            <a className="wa-alt" href={waHref(whatsappNumbers[1])} target="_blank" rel="noopener noreferrer">
              or send to {fmtPhone(whatsappNumbers[1])}
            </a>
          ) : null}
        </div>
        <div className="booking-ref">
          <span>Your booking reference</span>
          <strong>{result.id}</strong>
          <small>Please keep this number for all communication.</small>
        </div>
        <dl className="booking-summary">
          <div>
            <dt>Check-in</dt>
            <dd>{fmt(form.checkIn)}</dd>
          </div>
          <div>
            <dt>Check-out</dt>
            <dd>
              {fmt(form.checkOut)} <span className="muted">by {checkOutTime}</span>
            </dd>
          </div>
          <div>
            <dt>Stay</dt>
            <dd>
              {nights} night{nights === 1 ? "" : "s"} · {form.guests} guest{form.guests === 1 ? "" : "s"} · {form.rooms} room{form.rooms === 1 ? "" : "s"}
            </dd>
          </div>
          <div>
            <dt>Room</dt>
            <dd>{roomName}</dd>
          </div>
        </dl>
        <p className="booking-success-note">
          <Icon name="gate" size={18} /> Please remember: the main gate closes at {gateClosingTime}. Check-out time is {checkOutTime}.
        </p>
        <p className="booking-success-note">
          <Icon name="info" size={18} /> This is a booking request, not a confirmed reservation. No payment has been taken.
        </p>
        <p className="booking-success-note">
          <Icon name="shield" size={18} /> Please carry two national ID proofs for each guest. To cancel, call {phones.join(" / ")}.
        </p>
        <div className="btn-row no-print" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            Print / Save
          </button>
          <a className="btn btn-outline" href={telHref(phones[0])}>
            <Icon name="phone" size={18} /> Call {phones[0]}
          </a>
          <Link className="btn btn-outline" href="/home">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} className="booking-form card" onSubmit={onSubmit} noValidate aria-describedby="booking-form-note">
      <fieldset id="stay-details" className="booking-fieldset">
        <legend className="form-legend">
          <span className="step" aria-hidden="true">1</span> Your stay
          <span lang="hi" className="hi legend-hi">आपका प्रवास</span>
        </legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="checkIn">
              Check-in <span className="label-hi" lang="hi">आगमन</span>
            </label>
            <input
              className="input"
              id="checkIn"
              name="checkIn"
              type="date"
              min={today}
              max={addDays(today, BOOKING_LIMITS.maxAdvanceDays)}
              value={form.checkIn}
              onChange={(e) => set("checkIn", e.target.value)}
              required
              {...errProps("checkIn")}
            />
            <Err k="checkIn" />
          </div>
          <div className="field">
            <label htmlFor="checkOut">
              Check-out <span className="label-hi" lang="hi">प्रस्थान</span>
            </label>
            <input
              className="input"
              id="checkOut"
              name="checkOut"
              type="date"
              min={form.checkIn ? addDays(form.checkIn, 1) : addDays(today, 1)}
              value={form.checkOut}
              onChange={(e) => set("checkOut", e.target.value)}
              required
              {...errProps("checkOut")}
            />
            {errors.checkOut ? <Err k="checkOut" /> : <p className="field-hint">Check-out time: {checkOutTime}</p>}
          </div>
          <div className="field">
            <label htmlFor="guests">
              Number of guests <span className="label-hi" lang="hi">अतिथि</span>
            </label>
            <Stepper
              id="guests"
              label="number of guests"
              value={form.guests}
              min={1}
              max={BOOKING_LIMITS.maxGuests}
              onChange={(n) => set("guests", n)}
              invalid={!!errors.guests}
              describedBy={errors.guests ? "guests-error" : undefined}
            />
            <Err k="guests" />
          </div>
          <div className="field">
            <label htmlFor="rooms">
              Rooms / beds <span className="label-hi" lang="hi">कमरे / बेड</span>
            </label>
            <Stepper
              id="rooms"
              label="number of rooms"
              value={form.rooms}
              min={1}
              max={BOOKING_LIMITS.maxRooms}
              onChange={(n) => set("rooms", n)}
              invalid={!!errors.rooms}
              describedBy={errors.rooms ? "rooms-error" : undefined}
            />
            <Err k="rooms" />
          </div>
          {roomTypes.length > 1 ? (
            <div className="field span-2">
              <label htmlFor="roomType">
                Stay type <span className="label-hi" lang="hi">कक्ष प्रकार</span>
              </label>
              <select className="input" id="roomType" name="roomType" value={form.roomType} onChange={(e) => set("roomType", e.target.value)}>
                {roomTypes.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        {nights > 0 ? (
          <p className="stay-summary" aria-live="polite">
            <Icon name="calendar" size={18} />
            {fmt(form.checkIn)} → {fmt(form.checkOut)} · <strong>{nights} night{nights === 1 ? "" : "s"}</strong>
          </p>
        ) : null}
      </fieldset>

      <fieldset className="booking-fieldset">
        <legend className="form-legend">
          <span className="step" aria-hidden="true">2</span> Guest details
          <span lang="hi" className="hi legend-hi">अतिथि विवरण</span>
        </legend>
        <div className="form-grid">
          <div className="field span-2">
            <label htmlFor="fullName">
              Full name <span className="label-hi" lang="hi">पूरा नाम</span>
            </label>
            <input
              className="input"
              id="fullName"
              name="fullName"
              autoComplete="name"
              value={form.fullName}
              onChange={(e) => set("fullName", e.target.value)}
              required
              {...errProps("fullName")}
            />
            <Err k="fullName" />
          </div>
          <div className="field span-2">
            <label htmlFor="mobile">
              Mobile number <span className="label-hi" lang="hi">मोबाइल</span>
            </label>
            <div className="input-prefix">
              <span aria-hidden="true">+91</span>
              <input
                className="input"
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="10-digit mobile number"
                value={form.mobile}
                onChange={(e) => set("mobile", e.target.value)}
                required
                {...errProps("mobile")}
              />
            </div>
            <Err k="mobile" />
          </div>
          <div className="field span-2">
            <label htmlFor="specialRequest">
              Special request <span className="optional">(optional)</span>
            </label>
            <textarea
              className="input"
              id="specialRequest"
              name="specialRequest"
              rows={4}
              placeholder="e.g. expected arrival time, elderly family members, ground-floor preference…"
              value={form.specialRequest}
              onChange={(e) => set("specialRequest", e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      <div className="hp-field" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="booking-ack">
        <div className="booking-ack-times" aria-hidden="true">
          <span>
            <Icon name="clock" size={18} /> Check-out time: <strong>{checkOutTime}</strong>
          </span>
          <span>
            <Icon name="gate" size={18} /> Gate closing time: <strong>{gateClosingTime}</strong>
          </span>
        </div>
        <label className="check">
          <input
            type="checkbox"
            name="acknowledgedTimings"
            checked={form.acknowledgedTimings}
            onChange={(e) => set("acknowledgedTimings", e.target.checked)}
            {...errProps("acknowledgedTimings")}
          />
          <span>
            I have noted that check-out time is <strong>{checkOutTime}</strong> and the main gate closes at <strong>{gateClosingTime}</strong>, and will plan my arrival and return accordingly.
          </span>
        </label>
        <Err k="acknowledgedTimings" />
      </div>

      {serverError ? (
        <p className="form-status is-error" role="alert">
          {serverError}{" "}
          Please call <a href={telHref(phones[0])}>{phones[0]}</a>.
        </p>
      ) : null}

      <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending request…" : "Send booking request"}
      </button>
      <p id="booking-form-note" className="booking-form-note">
        <Icon name="shield" size={18} /> No payment is taken online. Your request goes directly to the Dharamshala ({phones.join(" / ")}).
      </p>
    </form>
  );
}
