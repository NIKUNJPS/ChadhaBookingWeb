/** Shared HTTP Basic Auth check for the admin area (used by the proxy and server actions). */
export function isAdminAuthorized(authorization: string | null): boolean {
  const password = process.env.ADMIN_PASSWORD;
  const user = process.env.ADMIN_USER || "admin";
  if (!password || !authorization) return false;
  const [scheme, encoded] = authorization.split(" ");
  if (scheme !== "Basic" || !encoded) return false;
  try {
    const [u, ...rest] = atob(encoded).split(":");
    return u === user && rest.join(":") === password;
  } catch {
    return false;
  }
}
