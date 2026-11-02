import Link from "next/link";
import type { Metadata } from "next";
import { admin } from "@/lib/booking/store";
import { todayIST } from "@/lib/booking/validation";
import { fmtLong, inr, SOURCE_LABELS } from "@/lib/booking/format";
import { yearReport } from "@/lib/booking/reports";
import { BarChart } from "@/components/admin/BarChart";
import { PrintButton } from "@/components/admin/Buttons";
import { BOOKING_SOURCES } from "@/types";

export const metadata: Metadata = { title: "Reports" };

const MONTH = (m: string) =>
  new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`)).slice(0, 3);
const MONTH_LONG = (m: string) =>
  new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
const pctFmt = (v: number) => `${Math.round(v)}%`;
/** One decimal below 10% so a quiet month doesn't read as 0%. */
const pctExact = (v: number) => `${v > 0 && v < 10 ? v.toFixed(1) : Math.round(v)}%`;
const inrShort = (v: number) => (v >= 100_000 ? `₹${(v / 100_000).toFixed(v % 100_000 ? 1 : 0)}L` : v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`);

/** Year report: occupancy, bookings, revenue by month; busiest nights; booking sources. */
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const { year: raw } = await searchParams;
  const thisYear = Number(todayIST().slice(0, 4));
  const year = raw && /^\d{4}$/.test(raw) ? Number(raw) : thisYear;
  const from = `${year}-01-01`;
  const to = `${year + 1}-01-01`;

  const [bookings, blocks, rooms] = await Promise.all([
    admin.bookingsBetween(from, to),
    admin.listBlocks({ from, to }),
    admin.listRooms(),
  ]);
  const r = yearReport(year, bookings, blocks, rooms);
  const t = r.totals;

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Reports {year}</h1>
          <p>Stays are counted night by night; bookings and revenue by the month of check-in.</p>
        </div>
        <div className="adm-actions">
          <Link className="abtn abtn-sm" href={`/admin/reports?year=${year - 1}`}>
            ‹ {year - 1}
          </Link>
          {year !== thisYear ? (
            <Link className="abtn abtn-sm" href="/admin/reports">
              This year
            </Link>
          ) : null}
          <Link className="abtn abtn-sm" href={`/admin/reports?year=${year + 1}`}>
            {year + 1} ›
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="admin-grid dash-tiles">
        <div className="admin-stat card">
          <span>Occupancy</span>
          <strong>{pctExact(t.occupancyPct)}</strong>
          <small>
            {t.roomNights} of {t.available} room-nights
          </small>
        </div>
        <div className="admin-stat card">
          <span>Bookings</span>
          <strong>{t.bookings}</strong>
          <small>
            {t.guests} guests · {t.lost} cancelled / no-show
          </small>
        </div>
        <div className="admin-stat card">
          <span>Revenue (booked)</span>
          <strong>{inr(t.revenue)}</strong>
          <small>{inr(t.advance)} taken as advance</small>
        </div>
      </div>

      <div className="report-grid">
        <section className="adm-panel" aria-labelledby="occ-h">
          <h2 id="occ-h">Occupancy by month</h2>
          <BarChart
            title={`Occupancy by month, ${year}`}
            fixedMax={100}
            format={pctFmt}
            bars={r.months.map((m) => ({ label: MONTH(m.month), name: MONTH_LONG(m.month), value: m.occupancyPct, display: pctExact(m.occupancyPct) }))}
          />
          <p className="field-hint">Rooms occupied ÷ rooms available each night (blocked rooms are not counted as available).</p>
        </section>

        <section className="adm-panel" aria-labelledby="bk-h">
          <h2 id="bk-h">Bookings by month of check-in</h2>
          <BarChart
            title={`Bookings by month, ${year}`}
            format={(v) => String(Math.round(v))}
            bars={r.months.map((m) => ({
              label: MONTH(m.month),
              name: MONTH_LONG(m.month),
              value: m.bookings,
              display: `${m.bookings} booking${m.bookings === 1 ? "" : "s"}${m.lost ? ` (+${m.lost} cancelled / no-show)` : ""}`,
              short: String(m.bookings),
            }))}
          />
        </section>

        <section className="adm-panel" aria-labelledby="rev-h">
          <h2 id="rev-h">Revenue by month of check-in</h2>
          <BarChart
            title={`Revenue by month, ${year}`}
            format={inrShort}
            bars={r.months.map((m) => ({ label: MONTH(m.month), name: MONTH_LONG(m.month), value: m.revenue, display: inr(m.revenue), short: inrShort(m.revenue) }))}
          />
          <p className="field-hint">Booked amount of confirmed, checked-in and checked-out stays. Payments are recorded by hand, so this is not a bank total.</p>
        </section>

        <section className="adm-panel" aria-labelledby="busy-h">
          <h2 id="busy-h">Busiest nights</h2>
          {r.busiest.length ? (
            <ol className="report-busy">
              {r.busiest.map((n) => (
                <li key={n.date}>
                  <Link href={`/admin/calendar?month=${n.date.slice(0, 7)}&day=${n.date}#day`}>{fmtLong(n.date)}</Link>
                  <span>
                    {n.occupied}/{n.total} rooms
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="field-hint">No stays recorded for {year}.</p>
          )}

          <h2 style={{ marginTop: 22 }}>Where bookings came from</h2>
          <table className="adm-table">
            <tbody>
              {BOOKING_SOURCES.map((s) => (
                <tr key={s}>
                  <th scope="row">{SOURCE_LABELS[s]}</th>
                  <td>{r.sources[s]}</td>
                  <td>{t.bookings ? `${Math.round((r.sources[s] / t.bookings) * 100)}%` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
