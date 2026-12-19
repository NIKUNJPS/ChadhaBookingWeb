/**
 * Runs once each time the server starts (Next.js instrumentation hook).
 *
 * Keep-alive: Render's free plan puts the site to sleep after 15 minutes without visitors.
 * Every 10 minutes the server calls its own PUBLIC address (/api/health), which goes through
 * Render like a real visitor, so the site never falls asleep. The ping itself does not touch
 * the database; about once an hour it also starts the stay reminders (src/lib/reminders.ts).
 *
 * The address is RENDER_EXTERNAL_URL (set by Render automatically) or KEEPALIVE_URL.
 * Set KEEPALIVE=off to disable. Off in `npm run dev` unless KEEPALIVE_URL is set.
 *
 * One always-on free service uses ~720–744 of Render's 750 free hours a month, so keep only
 * this one service on the free plan in the workspace.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.KEEPALIVE === "off") return;

  const base = (process.env.KEEPALIVE_URL || process.env.RENDER_EXTERNAL_URL || "").replace(/\/$/, "");
  const g = globalThis as unknown as { __keepAlive?: ReturnType<typeof setInterval> };
  if (g.__keepAlive) return;

  const port = process.env.PORT || "3000";
  const targets = base ? [`${base}/api/health`] : [];
  // Without a public address (e.g. `npm start` on a computer) still run reminders locally.
  if (!base && process.env.NODE_ENV === "production") targets.push(`http://127.0.0.1:${port}/api/health`);
  if (!targets.length) return;

  const ping = async () => {
    for (const url of targets) {
      try {
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
        if (!res.ok) console.warn(`[keep-alive] ${url} → ${res.status}`);
      } catch (err) {
        console.warn(`[keep-alive] ${url} failed`, err instanceof Error ? err.message : err);
      }
    }
  };

  const EVERY = 10 * 60_000; // well inside Render's 15-minute idle limit
  g.__keepAlive = setInterval(ping, EVERY);
  g.__keepAlive.unref?.();
  setTimeout(ping, 60_000).unref?.(); // first ping a minute after start-up
  console.info(`[keep-alive] pinging ${targets.join(", ")} every 10 minutes`);
}
