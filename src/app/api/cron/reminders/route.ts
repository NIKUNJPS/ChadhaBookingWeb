import { runReminders } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/reminders — runs the stay-reminder check now and reports what was sent.
 * Reminders already run automatically about once an hour; this is for testing or an external
 * cron. If CRON_SECRET is set, call it as /api/cron/reminders?key=<CRON_SECRET>.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && new URL(req.url).searchParams.get("key") !== secret) {
    return Response.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }
  const result = await runReminders();
  return Response.json({ ok: true, ...result }, { headers: { "Cache-Control": "no-store" } });
}
