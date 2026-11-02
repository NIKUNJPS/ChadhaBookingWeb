/** Re-mounts on every navigation → a soft CSS fade between pages (no JS animation library). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
