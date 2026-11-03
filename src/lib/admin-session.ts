import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdminCookie } from "@/lib/admin-auth";

/**
 * Guard for admin server actions and routes. The /admin proxy already checks the private-link
 * cookie; this re-checks it (defence in depth) and returns the name recorded in the audit log.
 */
export async function requireAdmin(): Promise<string> {
  if (!(await isAdminCookie((await cookies()).get(ADMIN_COOKIE)?.value))) throw new Error("Unauthorized");
  return "admin";
}
