"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { BookingStatus, RoomRequest } from "@/types";
import { moveBookingAction } from "@/app/admin/bookings/actions";
import { fmtDay, STATUS_LABELS } from "@/lib/booking/format";
import { addDays, nightsBetween } from "@/lib/booking/validation";

export interface TimelineBooking {
  id: string;
  fullName: string;
  status: BookingStatus;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: RoomRequest[];
}
export interface TimelineRoom {
  id: number;
  number: number;
  type: "family" | "bunk";
  active: boolean;
}
export interface TimelineBlock {
  id: number;
  roomId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

/** A row is a room, or `null` for "requests without a room". */
type RowId = number | null;

interface Drag {
  booking: TimelineBooking;
  fromRow: RowId;
  x0: number;
  y0: number;
  colW: number;
  active: boolean;
  dayDelta: number;
  toRow: RowId;
}

const LANE = 30;
const DRAGGABLE: readonly BookingStatus[] = ["requested", "confirmed", "checked-in"];

/**
 * Tape chart: rooms as rows, nights as columns. Bars run from the middle of the check-in day to
 * the middle of the check-out day, so a same-day turnover (10:00 AM check-out) sits end to end.
 * Drag a bar (or Alt + arrow keys) to change dates or room; the server re-checks clashes and the
 * bar springs back if the move is refused.
 */
export function Timeline({
  start,
  days,
  today,
  rooms,
  bookings,
  blocks,
}: {
  start: string;
  days: number;
  today: string;
  rooms: TimelineRoom[];
  bookings: TimelineBooking[];
  blocks: TimelineBlock[];
}) {
  const router = useRouter();
  const [local, setLocal] = useState(bookings);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => setLocal(bookings), [bookings]);
  useEffect(() => {
    if (!notice?.ok) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const dates = Array.from({ length: days }, (_, i) => addDays(start, i));
  const x = (d: string) => nightsBetween(start, d) + 0.5;
  const span = (a: string, b: string) => {
    const l = Math.max(0, x(a));
    const r = Math.min(days, x(b));
    return r > l ? { l, r, clipL: x(a) < 0, clipR: x(b) > days } : null;
  };
  const pct = (v: number) => `${(v / days) * 100}%`;

  const unassigned = local.filter((b) => b.rooms.length === 0);
  const rows: { id: RowId; room?: TimelineRoom }[] = [
    ...(unassigned.length || drag?.fromRow === null ? [{ id: null }] : []),
    ...rooms.map((room) => ({ id: room.id, room })),
  ];
  const roomRows = rows.filter((r) => r.room?.active);
  const roomNumber = (id: RowId) => rooms.find((r) => r.id === id)?.number;

  /** Client-side preview only — the server makes the real decision. */
  const clashes = (b: TimelineBooking, checkIn: string, checkOut: string, roomId: number, bed: number) =>
    local.some(
      (o) =>
        o.id !== b.id &&
        o.checkIn < checkOut &&
        o.checkOut > checkIn &&
        o.rooms.some((r) => r.roomId === roomId && (bed === 0 || r.bed === 0 || r.bed === bed)),
    ) || blocks.some((k) => k.roomId === roomId && k.startDate < checkOut && k.endDate > checkIn);

  async function move(b: TimelineBooking, dayDelta: number, fromRow: RowId, toRow: RowId) {
    const roomChanged = toRow !== fromRow;
    if (!dayDelta && !roomChanged) return;
    if (toRow === null) {
      setNotice({ ok: false, text: "To remove a room from a booking, use Edit on the booking page." });
      return;
    }
    const checkIn = addDays(b.checkIn, dayDelta);
    const checkOut = addDays(b.checkOut, dayDelta);
    const rooms =
      fromRow === null
        ? [{ roomId: toRow, bed: 0 }]
        : b.rooms.map((r) => (roomChanged && r.roomId === fromRow ? { roomId: toRow, bed: 0 } : r));
    const before = local;
    setLocal((prev) => prev.map((o) => (o.id === b.id ? { ...o, checkIn, checkOut, rooms } : o)));
    setBusy(b.id);
    setNotice(null);
    try {
      const res = await moveBookingAction({
        id: b.id,
        checkIn,
        checkOut,
        fromRoomId: roomChanged && fromRow !== null ? fromRow : undefined,
        toRoomId: roomChanged ? toRow : undefined,
      });
      if (!res.ok) {
        setLocal(before);
        setNotice({ ok: false, text: res.message ?? "Move refused." });
      } else {
        setNotice({
          ok: true,
          text: `${b.fullName}: room ${roomNumber(roomChanged ? toRow : fromRow) ?? "—"}, ${fmtDay(checkIn)} → ${fmtDay(checkOut)}.`,
        });
        router.refresh();
      }
    } catch {
      setLocal(before);
      setNotice({ ok: false, text: "Could not reach the server — nothing was changed." });
    } finally {
      setBusy(null);
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLElement>, b: TimelineBooking, row: RowId) => {
    if (e.button !== 0 || !DRAGGABLE.includes(b.status) || busy) return;
    const track = e.currentTarget.closest<HTMLElement>(".tl-track");
    if (!track) return;
    dragRef.current = { booking: b, fromRow: row, x0: e.clientX, y0: e.clientY, colW: track.clientWidth / days, active: false, dayDelta: 0, toRow: row };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.active && Math.hypot(dx, e.clientY - d.y0) < 6) return;
    const rowEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-row]");
    const toRow = rowEl ? (rowEl.dataset.row === "none" ? null : Number(rowEl.dataset.row)) : d.toRow;
    const next = { ...d, active: true, dayDelta: Math.round(dx / d.colW), toRow };
    dragRef.current = next;
    setDrag(next);
  };

  const endDrag = (commit: boolean) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (d?.active) {
      suppressClick.current = true;
      if (commit) void move(d.booking, d.dayDelta, d.fromRow, d.toRow);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent, b: TimelineBooking, row: RowId) => {
    if (!e.altKey || !DRAGGABLE.includes(b.status) || busy) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      void move(b, e.key === "ArrowLeft" ? -1 : 1, row, row);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const i = roomRows.findIndex((r) => r.id === row);
      const target = roomRows[i < 0 ? 0 : i + (e.key === "ArrowUp" ? -1 : 1)];
      if (target) void move(b, 0, row, target.id);
    }
  };

  const onTrackClick = (e: React.MouseEvent<HTMLDivElement>, room?: TimelineRoom) => {
    if (e.target !== e.currentTarget || !room?.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const day = dates[Math.floor(((e.clientX - rect.left) / rect.width) * days)];
    if (day) router.push(`/admin/bookings/new?room=${room.number}&checkIn=${day}&checkOut=${addDays(day, 1)}`);
  };

  const todayIdx = dates.indexOf(today);

  return (
    <div className="tl" style={{ "--days": days } as React.CSSProperties}>
      <p className="sr-only" id="tl-help">
        Alt plus left or right arrow moves a booking by one day; Alt plus up or down arrow moves it to the previous or next room.
      </p>
      <div role="status" aria-live="polite" className="tl-notice-wrap">
        {notice ? (
          <p className={`adm-alert ${notice.ok ? "adm-alert-ok" : "adm-alert-error"}`}>
            {notice.text}{" "}
            <button type="button" className="abtn abtn-sm" onClick={() => setNotice(null)} aria-label="Dismiss message">
              ✕
            </button>
          </p>
        ) : null}
      </div>

      <div className="tl-scroll">
        <div className={`tl-grid tl-days-${days}`}>
          <div className="tl-head" aria-hidden="true">
            <div className="tl-corner">Room</div>
            <div className="tl-dates">
              {dates.map((d, i) => (
                <div key={d} className={`tl-hd${d === today ? " is-today" : ""}`}>
                  {i === 0 || d.endsWith("-01") ? <span className="tl-month">{fmtDay(d).split(" ").pop()}</span> : null}
                  <span className="tl-wd">{fmtDay(d).slice(0, 2)}</span>
                  <strong>{Number(d.slice(8))}</strong>
                </div>
              ))}
            </div>
          </div>

          {rows.map(({ id: rowId, room }) => {
            type Item =
              | { kind: "booking"; b: TimelineBooking; beds: number[]; l: number; r: number; clipL: boolean; clipR: boolean }
              | { kind: "block"; k: TimelineBlock; l: number; r: number; clipL: boolean; clipR: boolean };
            const items: Item[] = [];
            for (const b of rowId === null ? unassigned : local.filter((o) => o.rooms.some((r) => r.roomId === rowId))) {
              const s = span(b.checkIn, b.checkOut);
              if (s) items.push({ kind: "booking", b, beds: b.rooms.filter((r) => r.roomId === rowId).map((r) => r.bed), ...s });
            }
            for (const k of rowId === null ? [] : blocks.filter((k) => k.roomId === rowId)) {
              const s = span(k.startDate, k.endDate);
              if (s) items.push({ kind: "block", k, ...s });
            }
            items.sort((a, b) => a.l - b.l);
            const laneEnds: number[] = [];
            const placed = items.map((it) => {
              let lane = laneEnds.findIndex((end) => end <= it.l + 1e-6);
              if (lane < 0) lane = laneEnds.push(it.r) - 1;
              else laneEnds[lane] = it.r;
              return { ...it, lane };
            });
            const lanes = Math.max(1, laneEnds.length);

            const ghost =
              drag?.active && drag.toRow === rowId
                ? (() => {
                    const ci = addDays(drag.booking.checkIn, drag.dayDelta);
                    const co = addDays(drag.booking.checkOut, drag.dayDelta);
                    const s = span(ci, co);
                    const bed = drag.fromRow === rowId ? (drag.booking.rooms.find((r) => r.roomId === rowId)?.bed ?? 0) : 0;
                    const bad = rowId === null || clashes(drag.booking, ci, co, rowId, bed);
                    return s ? { ...s, bad, label: `${fmtDay(ci)} → ${fmtDay(co)}` } : null;
                  })()
                : null;

            return (
              <div
                key={rowId ?? "none"}
                className={`tl-row${room && !room.active ? " is-inactive" : ""}${rowId === null ? " is-unassigned" : ""}${ghost ? " is-target" : ""}`}
                data-row={rowId ?? "none"}
                style={{ height: lanes * LANE + 8 }}
              >
                <div className="tl-label">
                  {room ? (
                    <Link href={`/admin/rooms/${room.number}`} aria-label={`Room ${room.number} history`}>
                      <strong>{room.number}</strong>
                      <small>{room.type === "bunk" ? "Bunk" : "Family"}</small>
                    </Link>
                  ) : (
                    <span>
                      <strong>—</strong>
                      <small>No room</small>
                    </span>
                  )}
                </div>
                <div
                  className="tl-track"
                  onClick={(e) => onTrackClick(e, room)}
                  title={room?.active ? `Room ${room.number}: click an empty day to book` : undefined}
                >
                  {todayIdx >= 0 ? <div className="tl-today" style={{ left: pct(todayIdx), width: pct(1) }} aria-hidden="true" /> : null}
                  {placed.map((it) =>
                    it.kind === "block" ? (
                      <Link
                        key={`k${it.k.id}`}
                        href="/admin/rooms"
                        className={`tl-bar tl-block${it.clipL ? " clip-l" : ""}${it.clipR ? " clip-r" : ""}`}
                        style={{ left: pct(it.l), width: pct(it.r - it.l), top: it.lane * LANE + 4 }}
                        title={`Blocked ${fmtDay(it.k.startDate)} → ${fmtDay(it.k.endDate)}${it.k.reason ? `: ${it.k.reason}` : ""}`}
                      >
                        Blocked{it.k.reason ? ` · ${it.k.reason}` : ""}
                      </Link>
                    ) : (
                      <Link
                        key={it.b.id}
                        href={`/admin/bookings/${it.b.id}`}
                        className={[
                          "tl-bar",
                          `st-${it.b.status}`,
                          it.clipL ? "clip-l" : "",
                          it.clipR ? "clip-r" : "",
                          DRAGGABLE.includes(it.b.status) ? "is-draggable" : "",
                          drag?.active && drag.booking.id === it.b.id && drag.fromRow === rowId ? "is-moving" : "",
                          busy === it.b.id ? "is-busy" : "",
                        ].join(" ")}
                        style={{ left: pct(it.l), width: pct(it.r - it.l), top: it.lane * LANE + 4 }}
                        title={`${it.b.fullName}${it.b.guests ? ` · ${it.b.guests} guests` : ""} · ${fmtDay(it.b.checkIn)} → ${fmtDay(it.b.checkOut)} · ${STATUS_LABELS[it.b.status]}`}
                        aria-label={`${it.b.fullName}, ${room ? `room ${room.number}` : "no room"}${it.beds.some((x) => x > 0) ? ` bed ${it.beds.join(", ")}` : ""}, ${fmtDay(it.b.checkIn)} to ${fmtDay(it.b.checkOut)}, ${STATUS_LABELS[it.b.status]}`}
                        aria-describedby={DRAGGABLE.includes(it.b.status) ? "tl-help" : undefined}
                        draggable={false}
                        onPointerDown={(e) => onPointerDown(e, it.b, rowId)}
                        onPointerMove={onPointerMove}
                        onPointerUp={() => endDrag(true)}
                        onPointerCancel={() => endDrag(false)}
                        onKeyDown={(e) => onKeyDown(e, it.b, rowId)}
                        onClick={(e) => {
                          if (suppressClick.current) {
                            e.preventDefault();
                            suppressClick.current = false;
                          }
                        }}
                      >
                        <span className="tl-name">{it.b.fullName}</span>
                        <span className="tl-meta">
                          {it.beds.some((x) => x > 0) ? ` · bed ${it.beds.join(",")}` : ""}
                          {it.b.guests ? ` · ${it.b.guests}` : ""}
                        </span>
                      </Link>
                    ),
                  )}
                  {ghost ? (
                    <div
                      className={`tl-ghost${ghost.bad ? " is-bad" : ""}`}
                      style={{ left: pct(ghost.l), width: pct(ghost.r - ghost.l) }}
                      aria-hidden="true"
                    >
                      {ghost.label}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
