/**
 * Private-link access to /admin (no username or password).
 *
 * The owner's link is `/admin?key=<ADMIN_KEY>`. Opening it once sets a long-lived, HttpOnly
 * cookie holding a hash of the key, so the browser stays signed in for a year. Without the
 * cookie (or a correct key) every /admin URL answers with the normal "page not found".
 * Changing ADMIN_KEY signs every device out. If ADMIN_KEY is empty the admin area is off.
 *
 * Uses only Web Crypto, so it works in the proxy and in server actions alike.
 */
export const ADMIN_COOKIE = "chadha_admin";
export const ADMIN_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

const encoder = new TextEncoder();

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings without revealing where they differ through timing. */
function safeEqual(a: string, b: string): boolean {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export const adminKeyConfigured = () => Boolean(process.env.ADMIN_KEY);

/** Cookie value for the current key (null when the admin area is off). */
export async function adminCookieValue(): Promise<string | null> {
  const key = process.env.ADMIN_KEY;
  return key ? sha256Hex(`chadha-admin-v1:${key}`) : null;
}

/** True when `?key=` matches ADMIN_KEY. A "+" in a pasted key may arrive as a space. */
export function isAdminKey(candidate: string | null): boolean {
  const key = process.env.ADMIN_KEY;
  if (!key || candidate === null) return false;
  return safeEqual(candidate.replace(/ /g, "+"), key);
}

export async function isAdminCookie(value: string | undefined): Promise<boolean> {
  const expected = await adminCookieValue();
  return Boolean(expected && value && safeEqual(value, expected));
}
