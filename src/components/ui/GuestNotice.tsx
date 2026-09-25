import type { GuestTimings } from "@/types";
import { Icon } from "./Icon";
import { Bell } from "./Motifs";

/**
 * The mandatory guest timings notice (check-out 10:00 AM, gate closing 10:00 PM).
 * Shown on the home page, booking page, room pages, contact page and footer.
 * Check-in time appears automatically once it is added in site settings.
 */
export function GuestNotice({
  timings,
  variant = "card",
  id,
}: {
  timings: GuestTimings;
  variant?: "card" | "compact";
  id?: string;
}) {
  const rows = [
    ...(timings.checkIn
      ? [{ icon: "calendar" as const, label: "Check-in time", hi: "चेक-इन समय", value: timings.checkIn }]
      : []),
    { icon: "clock" as const, label: "Check-out time", hi: "चेक-आउट समय", value: timings.checkOut },
    { icon: "gate" as const, label: "Main gate closing time", hi: "मुख्य द्वार बंद होने का समय", value: timings.gateClosing },
  ];

  if (variant === "compact") {
    return (
      <aside className="notice-compact" aria-label="Important guest timings" id={id}>
        <p className="notice-compact-title">
          <Icon name="info" size={18} /> Important guest notice
        </p>
        <dl>
          {rows.map((r) => (
            <div key={r.label}>
              <dt>
                <Icon name={r.icon} size={18} /> {r.label}
              </dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <p className="notice-compact-note">Guests are requested to plan their arrival and return accordingly.</p>
      </aside>
    );
  }

  return (
    <aside className="notice-card" aria-labelledby={id ? `${id}-title` : undefined} id={id}>
      <div className="notice-card-bells" aria-hidden="true">
        <Bell size={18} />
        <Bell size={24} />
        <Bell size={18} />
      </div>
      <p className="notice-card-kicker">
        Important Guest Notice <span lang="hi" className="hi">• महत्वपूर्ण अतिथि सूचना</span>
      </p>
      <h3 className="notice-card-title" id={id ? `${id}-title` : undefined}>
        Please plan your stay around these timings
      </h3>
      <dl className="notice-card-grid">
        {rows.map((r) => (
          <div key={r.label} className="notice-card-item">
            <span className="notice-card-icon">
              <Icon name={r.icon} size={28} />
            </span>
            <dt>
              {r.label}
              <span lang="hi" className="hi">{r.hi}</span>
            </dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="notice-card-note">
        Guests are requested to plan their arrival and return accordingly.
        <span lang="hi" className="hi"> कृपया अपने आगमन और वापसी की योजना इसी अनुसार बनाएँ।</span>
      </p>
    </aside>
  );
}
