"use client";

import { useActionState } from "react";
import type { BookingStatus } from "@/types";
import { changeStatusAction, type ActionResult } from "@/app/admin/bookings/actions";
import { ConfirmSubmit } from "./Buttons";

interface Step {
  to: BookingStatus;
  label: string;
  className?: string;
  confirm?: string;
}

function nextSteps(status: BookingStatus, hasRooms: boolean): Step[] {
  const cancel: Step = { to: "cancelled", label: "Cancel booking", className: "abtn abtn-danger", confirm: "Cancel this booking? The record is kept and can be reinstated." };
  switch (status) {
    case "requested":
      return [...(hasRooms ? [{ to: "confirmed" as const, label: "Confirm", className: "abtn abtn-primary" }] : []), { ...cancel, label: "Reject request" }];
    case "confirmed":
      return [
        { to: "checked-in", label: "Check in", className: "abtn abtn-primary" },
        { to: "no-show", label: "Mark no-show", confirm: "Mark this guest as a no-show? The room becomes free." },
        cancel,
      ];
    case "checked-in":
      return [{ to: "checked-out", label: "Check out", className: "abtn abtn-primary" }];
    case "cancelled":
    case "no-show":
      return [{ to: hasRooms ? "confirmed" : "requested", label: "Reinstate", confirm: "Reinstate this booking? Rooms are re-checked for clashes." }];
    default:
      return [];
  }
}

/** Status buttons on the booking page; clash/validation errors are shown inline. */
export function StatusActions({ id, status, hasRooms }: { id: string; status: BookingStatus; hasRooms: boolean }) {
  const [state, action] = useActionState<ActionResult, FormData>(changeStatusAction, { ok: true });
  const steps = nextSteps(status, hasRooms);
  if (!steps.length) return null;

  return (
    <form action={action} className="no-print">
      <input type="hidden" name="id" value={id} />
      <div className="adm-actions">
        {steps.map((s) => (
          <ConfirmSubmit key={s.to} name="status" value={s.to} className={s.className ?? "abtn"} confirm={s.confirm}>
            {s.label}
          </ConfirmSubmit>
        ))}
      </div>
      {!state.ok && state.message ? (
        <p role="alert" className="adm-alert adm-alert-error" style={{ marginTop: 10 }}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
