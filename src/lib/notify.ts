/**
 * Booking & enquiry notifications to the Dharamshala's phones.
 *
 * Numbers come from `siteSettings.contact.notifyNumbers` (9822419165, 7057700566).
 * Every configured channel is used; if none is configured the request is still saved
 * and the guest is shown a one-tap "Send on WhatsApp" button (see BookingForm).
 *
 * ── Channels (set in .env.local / hosting environment) ──────────────────────────
 * 1. WhatsApp via CallMeBot (free):
 *      From EACH receiving phone, send "I allow callmebot to send me messages"
 *      on WhatsApp to +34 644 66 32 62 — you receive an API key. Then set:
 *      CALLMEBOT_APIKEYS=919822419165:KEY1,917057700566:KEY2
 * 2. SMS via Fast2SMS (paid, Indian numbers):
 *      FAST2SMS_API_KEY=your_key      (Dev API → "Quick SMS" route)
 * 3. Any webhook (Google Apps Script, Zapier, your backend):
 *      BOOKING_WEBHOOK_URL / CONTACT_WEBHOOK_URL  (see booking/store.ts)
 */
import "server-only";
import type { Booking, ContactMessage } from "@/types";
import { siteSettings } from "@/content/site";

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const nights = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export function bookingMessage(b: Booking): string {
  const n = nights(b.checkIn, b.checkOut);
  return [
    "🙏 New booking request — Chadha Dharamshala",
    `Ref: ${b.id}`,
    `Name: ${b.fullName}`,
    `Mobile: +91 ${b.mobile}`,
    `Check-in: ${fmtDate(b.checkIn)}`,
    `Check-out: ${fmtDate(b.checkOut)} (${n} night${n === 1 ? "" : "s"})`,
    `Guests: ${b.guests} | Rooms: ${b.rooms}`,
    b.specialRequest ? `Request: ${b.specialRequest}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function enquiryMessage(m: ContactMessage): string {
  return [
    `🙏 New enquiry — Chadha Dharamshala`,
    `Topic: ${m.topic ?? "General"}`,
    `Name: ${m.name}`,
    `Mobile: +91 ${m.mobile}`,
    `Message: ${m.message}`,
  ].join("\n");
}

async function viaCallMeBot(text: string): Promise<boolean> {
  const raw = process.env.CALLMEBOT_APIKEYS;
  if (!raw) return false;
  const keys = new Map(
    raw
      .split(",")
      .map((p) => p.trim().split(":"))
      .filter((p) => p.length === 2)
      .map(([num, key]) => [num.replace(/\D/g, ""), key]),
  );
  const results = await Promise.all(
    siteSettings.contact.notifyNumbers.map(async (num) => {
      const key = keys.get(num);
      if (!key) return false;
      const url = `https://api.callmebot.com/whatsapp.php?phone=%2B${num}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(key)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      return res.ok;
    }),
  );
  return results.some(Boolean);
}

async function viaFast2Sms(text: string): Promise<boolean> {
  const key = process.env.FAST2SMS_API_KEY;
  if (!key) return false;
  const numbers = siteSettings.contact.notifyNumbers.map((n) => n.replace(/^91/, "")).join(",");
  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: { authorization: key, "Content-Type": "application/json" },
    body: JSON.stringify({ route: "q", message: text.replace("🙏 ", ""), language: "english", flash: 0, numbers }),
    signal: AbortSignal.timeout(8000),
  });
  const json = (await res.json().catch(() => ({}))) as { return?: boolean };
  return res.ok && json.return !== false;
}

/** Sends to every configured channel. Never throws. Returns true if at least one channel succeeded. */
export async function notifyOwners(text: string): Promise<boolean> {
  if (process.env.NOTIFY_DRY_RUN === "1") {
    console.info(`[notify:dry-run] to owners ${siteSettings.contact.notifyNumbers.join(", ")}:
${text}`);
    return true;
  }
  const channels = [viaCallMeBot, viaFast2Sms];
  const results = await Promise.all(
    channels.map((ch) =>
      ch(text).catch((err) => {
        console.warn(`[notify] ${ch.name} failed`, err);
        return false;
      }),
    ),
  );
  const sent = results.some(Boolean);
  if (!sent) console.info("[notify] No notification channel configured — set CALLMEBOT_APIKEYS or FAST2SMS_API_KEY.");
  return sent;
}

/** Whether any channel that reaches the owners' phones is configured. */
export const ownerChannelConfigured = () =>
  process.env.NOTIFY_DRY_RUN === "1" || Boolean(process.env.CALLMEBOT_APIKEYS || process.env.FAST2SMS_API_KEY);
