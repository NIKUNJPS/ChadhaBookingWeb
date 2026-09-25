/**
 * Devotional line-art motifs — lotus, flute & peacock feather, temple arch, bells.
 * Deliberately fine-lined and quiet: they decorate, they never dominate.
 * All are decorative (aria-hidden) unless given a title.
 */

type SvgProps = { className?: string; size?: number };

/** Brand emblem: a temple doorway arch holding a peacock feather rising from a lotus. */
export function Emblem({ className, size = 44, title }: SvgProps & { title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d="M11 59V31C11 18.5 20 10.5 32 6c12 4.5 21 12.5 21 25v28" strokeWidth="2.2" />
      <path d="M16.5 59V32c0-9 6-15.5 15.5-20.5C41.5 16.5 47.5 23 47.5 32v27" strokeWidth="1" opacity=".75" />
      <path d="M6 59h52" strokeWidth="2.2" />
      <path d="M32 6V2" strokeWidth="1.6" />
      <circle cx="32" cy="2" r="1.2" fill="currentColor" stroke="none" />
      {/* feather */}
      <path d="M32 47V26" strokeWidth="1.3" />
      <ellipse cx="32" cy="24" rx="5" ry="7" strokeWidth="1.5" />
      <ellipse cx="32" cy="25" rx="2.2" ry="3.2" fill="currentColor" stroke="none" opacity=".85" />
      <path d="m32 43-5.5-4.2M32 43l5.5-4.2M32 37.5l-4.6-3.6M32 37.5l4.6-3.6" strokeWidth="1.1" opacity=".8" />
      {/* lotus */}
      <path d="M32 55c-2.6-2.2-2.6-5.4 0-7.6 2.6 2.2 2.6 5.4 0 7.6Z" strokeWidth="1.4" />
      <path d="M32 55c-4.4 0-7.6-2-8.8-5.3 3.8-.4 6.8 1.6 8.8 5.3ZM32 55c4.4 0 7.6-2 8.8-5.3-3.8-.4-6.8 1.6-8.8 5.3Z" strokeWidth="1.4" />
    </svg>
  );
}

export function Lotus({ className, size = 56 }: SvgProps) {
  return (
    <svg viewBox="0 0 64 32" width={size} height={size / 2} className={className} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M32 3c6 7.5 6 17.5 0 25-6-7.5-6-17.5 0-25Z" />
      <path d="M32 28c-8-1.8-13.5-9.5-13.5-17.5 6.8 2.8 11.5 8.8 13.5 17.5ZM32 28c8-1.8 13.5-9.5 13.5-17.5-6.8 2.8-11.5 8.8-13.5 17.5Z" />
      <path d="M32 28c-10 .8-19.5-3.8-23.5-10.8 9-.8 17.5 3.6 23.5 10.8ZM32 28c10 .8 19.5-3.8 23.5-10.8-9-.8-17.5 3.6-23.5 10.8Z" />
      <path d="M16 31h32" strokeLinecap="round" />
    </svg>
  );
}

/** Centered divider: hairlines, diamonds and a lotus. */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={`ornament-divider ${className ?? ""}`} aria-hidden="true">
      <span className="ornament-line" />
      <svg viewBox="0 0 12 12" width="8" height="8"><path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" /></svg>
      <Lotus size={46} />
      <svg viewBox="0 0 12 12" width="8" height="8"><path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" /></svg>
      <span className="ornament-line" />
    </div>
  );
}

/** Krishna's flute crossed by a peacock feather — used sparingly in mandir sections. */
export function FluteFeather({ className, size = 180 }: SvgProps) {
  return (
    <svg viewBox="0 0 200 60" width={size} height={(size * 60) / 200} className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* flute */}
      <path d="M18 44 150 22" strokeWidth="3.4" />
      <path d="M18 44 150 22" strokeWidth="1.4" stroke="var(--flute-inner, #fff4df)" opacity=".5" />
      {[62, 76, 90, 104, 118].map((x) => (
        <circle key={x} cx={x} cy={44 - ((x - 18) * 22) / 132} r="1.5" fill="currentColor" stroke="none" />
      ))}
      <path d="M40 40.5c-2 3-2 7 1 10M44 39.8c1.5 3.4 1 7-1.5 9.8" strokeWidth="1" opacity=".8" />
      {/* feather */}
      <path d="M96 52c22-6 48-18 70-38" strokeWidth="1.2" />
      <g transform="rotate(-38 170 13)">
        <ellipse cx="170" cy="13" rx="12" ry="8" strokeWidth="1.3" />
        <ellipse cx="170.5" cy="13" rx="7" ry="4.6" strokeWidth="1" />
        <ellipse cx="171" cy="13" rx="3" ry="2.2" fill="currentColor" stroke="none" />
      </g>
      {[112, 124, 136, 148].map((x, i) => {
        const y = 52 - ((x - 96) * 38) / 70 + i * 0.4;
        return <path key={x} d={`M${x} ${y}l-5 -9M${x} ${y}l9 3`} strokeWidth=".8" opacity=".7" />;
      })}
    </svg>
  );
}

export function Bell({ className, size = 22 }: SvgProps) {
  return (
    <svg viewBox="0 0 24 32" width={size} height={(size * 32) / 24} className={className} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 0v6" />
      <circle cx="12" cy="7.5" r="1.5" />
      <path d="M12 9c-4.5 0-6.5 4-6.5 9.5V22h13v-3.5C18.5 13 16.5 9 12 9Z" />
      <path d="M3.5 22h17" />
      <circle cx="12" cy="25" r="1.8" fill="currentColor" stroke="none" />
      <path d="M8 13.5c.5-1.3 1.5-2 2.5-2.3" opacity=".6" />
    </svg>
  );
}

/** Row of three hanging temple bells for mandir headers. */
export function BellRow({ className }: { className?: string }) {
  return (
    <div className={`bell-row ${className ?? ""}`} aria-hidden="true">
      <Bell size={16} />
      <Bell size={22} />
      <Bell size={16} />
    </div>
  );
}

/** Decorative peacock feather for corners. */
export function PeacockFeather({ className, size = 90 }: SvgProps) {
  return (
    <svg viewBox="0 0 60 140" width={size * (60 / 140)} height={size} className={className} fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path d="M30 138C30 100 31 60 30 30" strokeWidth="1.2" />
      <ellipse cx="30" cy="22" rx="14" ry="20" strokeWidth="1.2" />
      <ellipse cx="30" cy="24" rx="8" ry="11" strokeWidth="1" />
      <ellipse cx="30" cy="26" rx="3.6" ry="5" fill="currentColor" stroke="none" />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = 48 + i * 9.5;
        const w = 16 - i * 1.2;
        return <path key={i} d={`M30 ${y}c-${w / 2} -2 -${w} -5 -${w} -9M30 ${y}c${w / 2} -2 ${w} -5 ${w} -9`} strokeWidth=".8" opacity=".75" />;
      })}
    </svg>
  );
}
