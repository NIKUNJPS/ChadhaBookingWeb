import { NextResponse } from "next/server";
import { validateContact } from "@/lib/booking/validation";
import { forwardToWebhook, messages } from "@/lib/booking/store";
import { rateLimit } from "@/lib/rate-limit";
import { enquiryMessage, notifyOwners } from "@/lib/notify";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ ok: false, message: "Too many requests." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  const result = validateContact(body);
  if (!result.ok) return NextResponse.json({ ok: false, errors: result.errors }, { status: 422 });

  const msg = await messages.create(result.data);
  await Promise.all([
    notifyOwners(enquiryMessage(msg)),
    forwardToWebhook(process.env.CONTACT_WEBHOOK_URL, { type: "contact.message", message: msg }),
  ]);
  return NextResponse.json({ ok: true }, { status: 201 });
}
