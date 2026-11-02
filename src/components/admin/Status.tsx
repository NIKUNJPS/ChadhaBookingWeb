import { BOOKING_STATUSES, type BookingStatus } from "@/types";
import { STATUS_LABELS } from "@/lib/booking/format";

/** Status pill — same colours in lists, calendar and timeline. */
export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`status status-${status}`}>{STATUS_LABELS[status]}</span>;
}

/** Colour key for statuses (plus "Blocked" for maintenance). */
export function StatusLegend({ withBlocked = false }: { withBlocked?: boolean }) {
  return (
    <ul className="adm-legend" aria-label="Status colours">
      {BOOKING_STATUSES.map((s) => (
        <li key={s}>
          <span className={`adm-dot st-${s}`} aria-hidden="true" />
          {STATUS_LABELS[s]}
        </li>
      ))}
      {withBlocked ? (
        <li>
          <span className="adm-dot st-blocked" aria-hidden="true" />
          Blocked
        </li>
      ) : null}
    </ul>
  );
}
