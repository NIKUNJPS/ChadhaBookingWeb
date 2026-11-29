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

/* ------------------------------------------------------------------ */
/* Messages to the GUEST's own WhatsApp / phone (stay reminders)        */
/* ------------------------------------------------------------------ */
/*
 * CallMeBot can only message phones that registered with it, so guests need a business sender:
 *
 * 1. WhatsApp Cloud API (Meta, official) — recommended:
 *      WHATSAPP_CLOUD_TOKEN=<permanent access token>
 *      WHATSAPP_CLOUD_PHONE_ID=<phone number ID from Meta → WhatsApp → API setup>
 *      WHATSAPP_CLOUD_TEMPLATE=<approved "utility" template name, e.g. stay_reminder>
 *      WHATSAPP_CLOUD_LANG=en          (template language code, default "en")
 *    WhatsApp only lets a business start a chat with an approved template. Create it in
 *    Meta → WhatsApp Manager → Message templates with 4 body variables, for example:
 *      "🙏 Jai Shree Krishna {{1}}. Reminder: your stay at Chadha Dharamshala, Nashik is {{2}}
 *       — check-in {{3}}. Booking ref {{4}}. Check-out 10:00 AM, gate closes 10:00 PM.
 *       Please bring 2 ID proofs for every guest."
 *    Without a template the plain text is sent instead, which WhatsApp delivers only if the
 *    guest messaged the number in the last 24 hours.
 * 2. SMS via Fast2SMS (FAST2SMS_API_KEY, the same key as the owner SMS).
 */

export interface GuestReminder {
  /** 10-digit Indian mobile. */
  mobile: string;
  text: string;
  /** Template variables {{1}}..{{4}}: name, "in 5 days", check-in date, booking ref. */
  params: [string, string, string, string];
}

async function guestViaWhatsAppCloud(m: GuestReminder): Promise<boolean> {
  const token = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneId = process.env.WHATSAPP_CLOUD_PHONE_ID;
  if (!token || !phoneId) return false;
  const template = process.env.WHATSAPP_CLOUD_TEMPLATE;
  const body = template
    ? {
        messaging_product: "whatsapp",
        to: `91${m.mobile}`,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_CLOUD_LANG || "en" },
          components: [{ type: "body", parameters: m.params.map((text) => ({ type: "text", text })) }],
        },
      }
    : { messaging_product: "whatsapp", to: `91${m.mobile}`, type: "text", text: { body: m.text } };
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.warn("[notify] WhatsApp Cloud API refused the message", res.status, await res.text().catch(() => ""));
  return res.ok;
}

async function guestViaFast2Sms(m: GuestReminder): Promise<boolean> {
  const key = process.env.FAST2SMS_API_KEY;
  if (!key) return false;
  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: { authorization: key, "Content-Type": "application/json" },
    body: JSON.stringify({ route: "q", message: m.text.replace(/🙏 ?/g, ""), language: "english", flash: 0, numbers: m.mobile }),
    signal: AbortSignal.timeout(10_000),
  });
  const json = (await res.json().catch(() => ({}))) as { return?: boolean };
  return res.ok && json.return !== false;
}

/** Whether any channel that can reach a guest's own phone is configured. */
export const guestChannelConfigured = () =>
  process.env.NOTIFY_DRY_RUN === "1" ||
  Boolean((process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_CLOUD_PHONE_ID) || process.env.FAST2SMS_API_KEY);

/** Whether any channel that reaches the owners' phones is configured. */
export const ownerChannelConfigured = () =>
  process.env.NOTIFY_DRY_RUN === "1" || Boolean(process.env.CALLMEBOT_APIKEYS || process.env.FAST2SMS_API_KEY);

/**
 * Sends a reminder to the guest: WhatsApp first, SMS only if WhatsApp isn't set up or fails.
 * Never throws. Returns the name of the channel that delivered it, or null.
 */
export async function notifyGuest(m: GuestReminder): Promise<string | null> {
  if (!/^\d{10}$/.test(m.mobile)) return null;
  if (process.env.NOTIFY_DRY_RUN === "1") {
    console.info(`[notify:dry-run] to guest +91 ${m.mobile}:
${m.text}`);
    return "dry-run";
  }
  for (const [name, ch] of [
    ["whatsapp", guestViaWhatsAppCloud],
    ["sms", guestViaFast2Sms],
  ] as const) {
    try {
      if (await ch(m)) return name;
    } catch (err) {
      console.warn(`[notify] guest ${name} failed`, err);
    }
  }
  return null;
}
