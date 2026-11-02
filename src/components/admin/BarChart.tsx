/**
 * Single-series bar chart as inline SVG (no chart library). One hue, rounded data ends,
 * recessive grid, the peak labelled directly, every bar's value shown on hover / focus / tap,
 * and the same numbers available as a table.
 */
export interface Bar {
  /** Short axis label, e.g. "Jan". */
  label: string;
  /** Full name for tooltips and the table, e.g. "January 2026". */
  name: string;
  value: number;
  /** Formatted value for tooltips and the table, e.g. "6 bookings (+2 cancelled)". */
  display: string;
  /** Compact value drawn above the bar (defaults to `display`), e.g. "6". */
  short?: string;
}

/** Axis top and gridline step: about four steps of 1, 2, 2.5 or 5 × a power of ten. */
function niceScale(max: number): { max: number; step: number } {
  if (max <= 0) return { max: 4, step: 1 };
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow);
  return { max: step * Math.ceil(max / step), step };
}

// Drawn at roughly 1:1 on a phone; scales up on wider screens.
const W = 360;
const H = 190;
const PAD = { top: 20, right: 4, bottom: 22, left: 40 };

export function BarChart({
  title,
  bars,
  format,
  fixedMax,
}: {
  /** Accessible chart name; also the table caption. */
  title: string;
  bars: Bar[];
  format: (v: number) => string;
  /** e.g. 100 for percentages. */
  fixedMax?: number;
}) {
  const { max, step } = fixedMax ? { max: fixedMax, step: fixedMax / 4 } : niceScale(Math.max(...bars.map((b) => b.value)));
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / bars.length;
  const barW = Math.max(4, slot - 4);
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const peak = bars.reduce((best, b, i) => (b.value > (bars[best]?.value ?? -1) ? i : best), 0);

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={title} className="chart-svg">
        {ticks.map((t) => (
          <g key={t} aria-hidden="true">
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={t === 0 ? "chart-base" : "chart-grid"} />
            <text x={PAD.left - 8} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
              {format(t)}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2;
          const top = y(b.value);
          const h = PAD.top + plotH - top;
          const r = Math.min(4, h, barW / 2);
          // Rounded only at the data end; square on the baseline.
          const d =
            h > 0
              ? `M${x},${PAD.top + plotH} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${PAD.top + plotH} Z`
              : "";
          return (
            <g key={b.name} className={`chart-bar${i === peak && b.value > 0 ? " is-peak" : ""}`} tabIndex={0} role="img" aria-label={`${b.name}: ${b.display}`}>
              <title>{`${b.name}: ${b.display}`}</title>
              {/* Hit target taller and wider than the mark. */}
              <rect x={PAD.left + i * slot} y={PAD.top} width={slot} height={plotH} className="chart-hit" />
              {d ? <path d={d} className="chart-mark" /> : null}
              <text x={x + barW / 2} y={Math.max(top - 6, 12)} textAnchor="middle" className="chart-value">
                {b.short ?? b.display}
              </text>
              <text x={x + barW / 2} y={H - 6} textAnchor="middle" className="chart-label" aria-hidden="true">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
      <details className="chart-table">
        <summary>Show as table</summary>
        <table className="adm-table">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {bars.map((b) => (
              <tr key={b.name}>
                <th scope="row">{b.name}</th>
                <td>{b.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
