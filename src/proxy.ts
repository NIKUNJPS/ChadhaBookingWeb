import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, ADMIN_COOKIE_MAX_AGE, adminCookieValue, adminKeyConfigured, isAdminCookie, isAdminKey } from "@/lib/admin-auth";

/** The site's ordinary 404 page, so /admin looks like any other missing page to strangers. */
const notFound = (req: NextRequest) => NextResponse.rewrite(new URL("/__not-found", req.url), { status: 404 });

/**
 * Guards /admin with the owner's private link (see src/lib/admin-auth.ts).
 *  • /admin…?key=<ADMIN_KEY> → remember this browser (cookie) and reload without the key.
 *  • a remembered browser → allowed.
 *  • anything else → page not found.
 */
export async function proxy(req: NextRequest) {
  if (!adminKeyConfigured()) return notFound(req);

  const key = req.nextUrl.searchParams.get("key");
  if (key !== null) {
    if (!isAdminKey(key)) return notFound(req);
    // Behind Render/Vercel the app itself sees http://; the visitor's real address is in the
    // forwarded headers. (The proxy only accepts absolute redirect URLs.)
    const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || req.nextUrl.protocol.replace(":", "");
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host;
    const clean = new URL(`${req.nextUrl.pathname}${req.nextUrl.search}`, `${proto}://${host}`);
    clean.searchParams.delete("key");
    const res = NextResponse.redirect(clean, 303);
    res.cookies.set(ADMIN_COOKIE, (await adminCookieValue())!, {
      httpOnly: true,
      secure: proto === "https",
      sameSite: "lax",
      path: "/admin",
      maxAge: ADMIN_COOKIE_MAX_AGE,
    });
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  }

  if (await isAdminCookie(req.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();
  return notFound(req);
}

export const config = { matcher: ["/admin/:path*", "/admin"] };
