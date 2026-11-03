import Link from "next/link";
import type { Metadata } from "next";
import "../admin.css";
import { admin } from "@/lib/booking/store";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
  // Home-screen shortcut / installed app opens the admin, not the public site.
  manifest: "/admin/manifest.webmanifest",
  applicationName: "Chadha Admin",
  appleWebApp: { capable: true, title: "Chadha Admin", statusBarStyle: "black-translucent" },
};
export const dynamic = "force-dynamic";

/** Admin shell (no public header/footer). Open without a login; kept out of search engines (noindex). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const requests = (await admin.listBookings({ status: ["requested"] })).length;

  return (
    <div className="adm">
      <a href="#adm-main" className="adm-skip">
        Skip to content
      </a>
      <header className="adm-top">
        <div className="adm-top-inner">
          <Link href="/admin" className="adm-brand">
            Chadha Dharamshala
            <small>Booking admin</small>
          </Link>
          <Link href="/admin/bookings/new" className="abtn abtn-primary abtn-sm">
            + New booking
          </Link>
          <Link href="/" className="adm-top-link">
            Site
          </Link>
        </div>
      </header>
      <AdminNav requests={requests} />
      <main id="adm-main" className="adm-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
