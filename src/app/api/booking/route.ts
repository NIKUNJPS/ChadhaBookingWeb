import { NextResponse } from "next/server";
import { validateBooking } from "@/lib/booking/validation";
import { bookings, forwardToWebhook } from "@/lib/booking/store";
import { rateLimit } from "@/lib/rate-limit";
import { bookingMessage, notifyOwners } from "@/lib/notify";

/**
 * POST /api/booking — creates a booking REQUEST (status "requested").
 * No payment is processed. See src/lib/payments for adding a gateway later.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`booking:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ ok: false, message: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true, booking: { id: "CDS-RECEIVED" } });
  }

  const result = validateBooking(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: "Please correct the highlighted fields.", errors: result.errors }, { status: 422 });
  }

  const booking = await bookings.create(result.data);
  const [notified] = await Promise.all([
    notifyOwners(bookingMessage(booking)),
    forwardToWebhook(process.env.BOOKING_WEBHOOK_URL, { type: "booking.requested", booking }),
  ]);

  return NextResponse.json({ ok: true, notified, booking: { id: booking.id, status: booking.status } }, { status: 201 });
}
