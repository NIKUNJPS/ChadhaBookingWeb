import type { IconName } from "@/types";

/** Line icons drawn in a consistent 1.5px stroke to sit quietly beside heritage typography. */
const paths: Record<IconName, React.ReactNode> = {
  bed: (
    <>
      <path d="M3 18v-5.5A2.5 2.5 0 0 1 5.5 10h13a2.5 2.5 0 0 1 2.5 2.5V18" />
      <path d="M3 18h18M3 21v-3M21 21v-3" />
      <path d="M6 10V7.5A1.5 1.5 0 0 1 7.5 6h3A1.5 1.5 0 0 1 12 7.5V10m0 0V7.5A1.5 1.5 0 0 1 13.5 6h3A1.5 1.5 0 0 1 18 7.5V10" />
    </>
  ),
  fan: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <path d="M12 10.4C11.4 6.5 12.6 3 15.2 3c2.3 0 2 3.3-1.6 6.2" />
      <path d="M13.4 12.9c3.6 1.6 5.7 4.6 4.4 6.8-1.2 2-4-.1-5-4.4" />
      <path d="M10.6 12.6c-3 2.6-6.6 3-7.6.8-.9-2.1 2.4-3.6 6.8-2.4" />
    </>
  ),
  window: (
    <>
      <path d="M5 21V8a7 7 0 0 1 14 0v13z" />
      <path d="M12 1.5V21M5 12h14M3 21h18" />
    </>
  ),
  chair: (
    <>
      <path d="M7 13V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8" />
      <path d="M5 13h14l-1 3H6zM7 16l-1 5M17 16l1 5" />
    </>
  ),
  bath: (
    <>
      <path d="M3.5 12h17v2.5A4.5 4.5 0 0 1 16 19H8a4.5 4.5 0 0 1-4.5-4.5z" />
      <path d="M6 12V5.5A2.5 2.5 0 0 1 10.3 4M7.5 19 6.5 21M16.5 19l1 2" />
      <path d="M9 6.5h3" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 20c-.5-8.5 4.5-15 15-15 .5 10-5 15.5-13.5 15" />
      <path d="M5 20c3-4 6-7 10-9.5" />
    </>
  ),
  temple: (
    <>
      <path d="M12 1.5v2.5M12 4c-2 1.3-3.5 3-3.5 5.5h7C15.5 7 14 5.3 12 4Z" />
      <path d="M7 13.5c0-2 .8-3.3 1.8-4h6.4c1 .7 1.8 2 1.8 4" />
      <path d="M4.5 13.5h15M6 13.5V21M18 13.5V21M3 21h18" />
      <path d="M10 21v-3.5a2 2 0 0 1 4 0V21" />
    </>
  ),
  store: (
    <>
      <path d="M3 9.5 4.6 4h14.8L21 9.5" />
      <path d="M3 9.5h18v1a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10.5z" />
      <path d="M5 12.8V21h14v-8.2M10 21v-5h4v5" />
    </>
  ),
  arch: (
    <>
      <path d="M4.5 21V10.5a7.5 7.5 0 0 1 15 0V21" />
      <path d="M8.5 21v-8a3.5 3.5 0 0 1 7 0v8M2.5 21h19M12 3V1.5" />
    </>
  ),
  balcony: (
    <>
      <path d="M8 12V5.5a4 4 0 0 1 8 0V12" />
      <path d="M3 12h18M3 21h18M5 12v9M9 12v9M12 12v9M15 12v9M19 12v9" />
    </>
  ),
  courtyard: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="1.5" />
      <rect x="8.5" y="8.5" width="7" height="7" rx="1" />
      <path d="m3 3 5.5 5.5M21 3l-5.5 5.5M3 21l5.5-5.5M21 21l-5.5-5.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.4-3.6 2.8-5.6 6-5.6s5.6 2 6 5.6" />
      <path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.6c2 .6 3.2 2.4 3.5 5.4" />
    </>
  ),
  door: (
    <>
      <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16" />
      <path d="M8.5 6h7v5h-7zM8.5 13.5h7V18h-7z" />
    </>
  ),
  lamp: (
    <>
      <path d="M3.5 14.5c0 2.8 3.8 4.8 8.5 4.8s8.5-2 8.5-4.8z" />
      <path d="M12 14.5c-1.8-1.6-1.8-4 0-7 1.8 3 1.8 5.4 0 7Z" />
      <path d="M9 21.5h6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  gate: (
    <>
      <path d="M3.5 21V10a8.5 8.5 0 0 1 17 0v11" />
      <path d="M12 3v18M7.5 21v-9M16.5 21v-9M2 21h20" />
    </>
  ),
  phone: (
    <path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11.5 11.5 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.8 1.8 0 0 1-1.9 1.8C10.5 20.3 3.7 13.5 3.2 5.4A1.8 1.8 0 0 1 5 3.5Z" />
  ),
  whatsapp: (
    <>
      <path d="M3.3 20.7 4.6 16a8.9 8.9 0 1 1 3.4 3.4z" />
      <path d="M9 7.8c.3-.5.8-.5 1-.1l.8 1.9c.1.3 0 .6-.2.8l-.6.6a6.4 6.4 0 0 0 3 3l.6-.6c.2-.2.5-.3.8-.2l1.9.8c.4.2.4.7-.1 1-.9.8-2 1.1-3.3.5a9.3 9.3 0 0 1-4.3-4.3c-.6-1.3-.3-2.5.4-3.4Z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21.5s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12Z" />
      <circle cx="12" cy="9.5" r="2.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2" />
    </>
  ),
  family: (
    <>
      <circle cx="7" cy="6" r="2.5" />
      <circle cx="17" cy="6" r="2.5" />
      <circle cx="12" cy="11.5" r="1.9" />
      <path d="M3 20v-5.5A3.5 3.5 0 0 1 6.5 11H8M21 20v-5.5a3.5 3.5 0 0 0-3.5-3.5H16M9 20v-2.5a3 3 0 0 1 6 0V20" />
    </>
  ),
  basket: (
    <>
      <path d="M3 10h18l-2 10.5H5z" />
      <path d="m7.5 10 3.5-6.5M16.5 10 13 3.5M9 13.5v4M12 13.5v4M15 13.5v4" />
    </>
  ),
  almond: (
    <>
      <path d="M12 2.5c4.3 3.2 6.5 7.4 6.5 11.5a6.5 6.5 0 0 1-13 0c0-4.1 2.2-8.3 6.5-11.5Z" />
      <path d="M12 6c-1.4 3.8-1.4 9.4 0 14" />
    </>
  ),
  box: (
    <>
      <path d="m12 2.8 8.5 4.4v9.6L12 21.2l-8.5-4.4V7.2z" />
      <path d="m3.5 7.2 8.5 4.4 8.5-4.4M12 11.6v9.6M7.8 5l8.4 4.4" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />
      <path d="M19 16.5c.2 1.5.9 2.2 2.5 2.5-1.6.3-2.3 1-2.5 2.5-.2-1.5-.9-2.2-2.5-2.5 1.6-.3 2.3-1 2.5-2.5Z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.8 19.5 5.5v6c0 4.8-3.2 8.3-7.5 9.7-4.3-1.4-7.5-4.9-7.5-9.7v-6z" />
      <path d="m8.8 12 2.2 2.2 4.3-4.4" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  check: <path d="m4.5 12.5 4.8 4.8 10.2-10.6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </>
  ),
};

export function Icon({
  name,
  size = 24,
  className,
  strokeWidth = 1.5,
  title,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {paths[name]}
    </svg>
  );
}
