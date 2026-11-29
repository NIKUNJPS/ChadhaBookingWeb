import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { runRemindersThrottled } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/**
 * GET /api/health — 200 when the app can reach its database.
 * Used by Render's health check and by the keep-alive ping (src/instrumentation.ts), which
 * also drives the stay reminders: each ping starts a reminder check in the background
 * (at most once every 5 minutes), so the response stays instant.
 */
export async function GET() {
  try {
    const db = await getDb();
    await db.execute(sql`select 1`);
    runRemindersThrottled();
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[health] database check failed", err);
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
