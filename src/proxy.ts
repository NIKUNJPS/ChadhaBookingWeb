import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";

/**
 * Protects /admin with HTTP Basic Auth (ADMIN_USER / ADMIN_PASSWORD env vars).
 * If ADMIN_PASSWORD is not set, the admin area is disabled entirely.
 * Replace with full authentication (e.g. Auth.js) when the complete admin backend is built.
 */
export function proxy(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return new NextResponse("Admin is not configured. Set ADMIN_PASSWORD in the environment.", { status: 404 });
  }
  if (isAdminAuthorized(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Dharamshala Admin", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/admin"] };
