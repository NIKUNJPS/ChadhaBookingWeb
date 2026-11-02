/**
 * Bookings list filters, read from / written to the URL so a filtered list can be bookmarked,
 * shared between the list page and the CSV export, and works without JavaScript.
 */
import { BOOKING_STATUSES, type BookingStatus } from "@/types";

export const SORT_KEYS = ["checkIn", "created", "name", "balance"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface BookingFilters {
  q: string;
  /** A status, or "active" = requested + confirmed + checked-in. */
  status: BookingStatus | "active" | "";
  /** Stays with at least one night in [from, to]. */
  from: string;
  to: string;
  room: number | null;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
}

export const PAGE_SIZE = 50;

const iso = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

type Params = Record<string, string | string[] | undefined>;

export function parseFilters(sp: Params): BookingFilters {
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
  };
  const status = one("status");
  const sort = one("sort") as SortKey;
  const room = Number.parseInt(one("room"), 10);
  const page = Number.parseInt(one("page"), 10);
  return {
    q: one("q").slice(0, 80),
    status: status === "active" || (BOOKING_STATUSES as readonly string[]).includes(status) ? (status as BookingFilters["status"]) : "",
    from: iso(one("from")),
    to: iso(one("to")),
    room: Number.isInteger(room) ? room : null,
    sort: SORT_KEYS.includes(sort) ? sort : "checkIn",
    dir: one("dir") === "asc" ? "asc" : "desc",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Query string for filters (defaults omitted). `patch` overrides individual values. */
export function filterQuery(f: BookingFilters, patch: Partial<BookingFilters> = {}): string {
  const v = { ...f, ...patch };
  const p = new URLSearchParams();
  if (v.q) p.set("q", v.q);
  if (v.status) p.set("status", v.status);
  if (v.from) p.set("from", v.from);
  if (v.to) p.set("to", v.to);
  if (v.room !== null) p.set("room", String(v.room));
  if (v.sort !== "checkIn") p.set("sort", v.sort);
  if (v.dir !== "desc") p.set("dir", v.dir);
  if (v.page > 1) p.set("page", String(v.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const hasFilters = (f: BookingFilters) => Boolean(f.q || f.status || f.from || f.to || f.room !== null);
