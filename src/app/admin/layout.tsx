import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import "../admin.css";
import { admin } from "@/lib/booking/store";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** Admin shell (no public header/footer). Every /admin route is behind Basic Auth (src/proxy.ts). */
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
      <Suspense fallback={<nav className="adm-nav" aria-label="Admin" />}>
        <AdminNav requests={requests} />
      </Suspense>
      <main id="adm-main" className="adm-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
