import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { runRemindersThrottled } from "@/lib/reminders";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * GET /api/health — 200 when the web server is up. It does NOT query the database.
 *
 * Render's health check and the keep-alive pings (src/instrumentation.ts, the GitHub Action)
 * call this all day. If every call ran a query, the Neon database could never go to sleep and
 * the free plan's monthly compute hours ran out mid-month, taking the whole site down.
 *
 * Each call still starts the stay-reminder check in the background, at most once an hour and
 * only during sending hours, so the database wakes a handful of times a day at most.
 *
 * GET /api/health?db=1 — also checks the database (503 if unreachable). For checking by hand.
 */
export async function GET(req: Request) {
  runRemindersThrottled();
  if (new URL(req.url).searchParams.get("db") !== "1") {
    return Response.json({ ok: true }, { headers: noStore });
  }
  try {
    const db = await getDb();
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, db: true }, { headers: noStore });
  } catch (err) {
    console.error("[health] database check failed", err);
    return Response.json({ ok: false, db: false }, { status: 503, headers: noStore });
  }
}
