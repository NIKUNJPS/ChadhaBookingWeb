import "server-only";

/**
 * Name recorded in the audit log for changes made in the admin.
 * The admin is open (no login) at the owner's request; it is kept out of search engines by
 * the X-Robots-Tag header (next.config.ts), the noindex meta tag and robots.txt.
 */
export async function adminActor(): Promise<string> {
  return "admin";
}
