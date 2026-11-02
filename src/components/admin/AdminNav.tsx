"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/timeline", label: "Timeline" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/bookings?status=requested", label: "Web requests", badge: true },
  { href: "/admin/arrivals", label: "Arrivals" },
  { href: "/admin/rooms", label: "Rooms" },
] as const;

/** Horizontal, scrollable admin navigation (thumb-friendly on phones). */
export function AdminNav({ requests }: { requests: number }) {
  const path = usePathname();
  const status = useSearchParams().get("status");

  const isCurrent = (href: string, exact = false) => {
    const [p, q] = href.split("?");
    if (q) return path === p && `?${new URLSearchParams({ status: status ?? "" })}` === `?${q}`;
    if (exact) return path === p;
    return (path === p || path.startsWith(`${p}/`)) && !(p === "/admin/bookings" && status === "requested");
  };

  return (
    <nav className="adm-nav" aria-label="Admin">
      <ul>
        {ITEMS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={isCurrent(item.href, "exact" in item && item.exact) ? "page" : undefined}>
              {item.label}
              {"badge" in item && requests > 0 ? (
                <span className="adm-badge" aria-label={`${requests} new`}>
                  {requests}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
