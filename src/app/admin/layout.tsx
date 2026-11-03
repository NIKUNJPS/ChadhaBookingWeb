import Link from "next/link";
import type { Metadata } from "next";
import "../admin.css";
import { admin } from "@/lib/booking/store";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** Admin shell (no public header/footer). Every /admin route needs the private link (src/proxy.ts). */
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
          {/* Plain link: a full request so the cookie is cleared server-side. */}
          <a href="/admin/lock" className="adm-top-link" title="Forget this device — the private link is needed to open the admin again">
            Lock
          </a>
        </div>
      </header>
      <AdminNav requests={requests} />
      <main id="adm-main" className="adm-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
