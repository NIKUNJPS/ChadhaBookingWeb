"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setOfflineAction } from "@/app/admin/calendar/actions";

/**
 * "Offline" tick beside a room in the calendar's day panel. Ticking books the room for that
 * night (guest came directly, not through the website); unticking frees it again.
 */
export function OfflineToggle({
  roomId,
  roomNumber,
  date,
  bookingId,
  confirmText,
}: {
  roomId: number;
  roomNumber: number;
  date: string;
  /** The offline booking holding the room that night, if any. */
  bookingId?: string;
  /** Asked before unticking a booking that has guest details or covers more than this night. */
  confirmText?: string;
}) {
  const [checked, setChecked] = useOptimistic(Boolean(bookingId));
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const onChange = (next: boolean) => {
    if (!next && confirmText && !window.confirm(confirmText)) return;
    setError("");
    start(async () => {
      setChecked(next);
      try {
        const res = await setOfflineAction(next ? { booked: true, roomId, date } : { booked: false, bookingId: bookingId! });
        if (!res.ok) setError(res.message ?? "Could not save.");
      } catch {
        setError("Could not reach the server — nothing was changed.");
      }
    });
  };

  return (
    <span className="cal-offline">
      <label>
        <input
          type="checkbox"
          checked={checked}
          disabled={pending}
          onChange={(e) => onChange(e.target.checked)}
          aria-label={`Room ${roomNumber} booked offline`}
        />
        Offline
      </label>
      {error ? (
        <span role="alert" className="field-error">
          {error}
        </span>
      ) : null}
    </span>
  );
}
