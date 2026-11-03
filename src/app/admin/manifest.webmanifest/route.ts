import type { MetadataRoute } from "next";

/**
 * Web app manifest for the admin, so "Add to Home screen" / "Install" / "Create shortcut" on an
 * admin page opens /admin instead of the public site. Its own `id` keeps it a separate app from
 * the public site's manifest (src/app/manifest.ts).
 */
const manifest: MetadataRoute.Manifest = {
  id: "/admin",
  name: "Chadha Dharamshala — Booking Admin",
  short_name: "Chadha Admin",
  description: "Bookings, calendar, rooms and web requests for Shree Ganeshdas Gopaldas Chadha Dharamshala.",
  start_url: "/admin",
  scope: "/admin",
  display: "standalone",
  orientation: "any",
  background_color: "#FFF4DF",
  theme_color: "#2A1710",
  icons: [
    { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  ],
  shortcuts: [
    { name: "New booking", url: "/admin/bookings/new" },
    { name: "Web requests", url: "/admin/requests" },
    { name: "Calendar", url: "/admin/calendar" },
    { name: "Today's arrivals", url: "/admin/arrivals" },
  ],
};

export function GET() {
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
