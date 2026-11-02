"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/timeline", label: "Timeline" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/requests", label: "Web requests", badge: true },
  { href: "/admin/arrivals", label: "Arrivals" },
  { href: "/admin/rooms", label: "Rooms" },
  { href: "/admin/reports", label: "Reports" },
] as const;

/** Horizontal, scrollable admin navigation (thumb-friendly on phones). */
export function AdminNav({ requests }: { requests: number }) {
  const path = usePathname();

  const isCurrent = (href: string, exact = false) => (exact ? path === href : path === href || path.startsWith(`${href}/`));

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
