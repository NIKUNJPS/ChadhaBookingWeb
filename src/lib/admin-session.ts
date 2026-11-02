import "server-only";
import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";

/**
 * Guard for admin server actions and pages. The /admin proxy already requires Basic Auth;
 * this re-checks it (defence in depth) and returns the user name recorded in the audit log.
 */
export async function requireAdmin(): Promise<string> {
  if (!isAdminAuthorized((await headers()).get("authorization"))) throw new Error("Unauthorized");
  return process.env.ADMIN_USER || "admin";
}
