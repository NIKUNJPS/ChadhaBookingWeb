import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** GET /admin/lock — forget this browser; the private link is needed again to get back in. */
export function GET() {
  const res = new NextResponse(null, { status: 303, headers: { Location: "/" } });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/admin", maxAge: 0 });
  return res;
}
