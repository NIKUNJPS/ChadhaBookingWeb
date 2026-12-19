/**
 * Database connection.
 *
 * • DATABASE_URL on Neon (Vercel integration): Neon's serverless driver over WebSockets —
 *   fast cold starts on serverless, real transactions.
 * • DATABASE_URL anywhere else (Render Postgres, any standard Postgres): node-postgres over TCP.
 *   Set DB_DRIVER=neon or DB_DRIVER=pg to override the automatic choice.
 * • DATABASE_URL empty, local development only: an embedded Postgres (PGlite) stored in
 *   `.data/pglite`, migrated automatically on first use — no Docker or install needed.
 *   Only one process can open it at a time, so stop `npm run dev` before running db scripts.
 * • DATABASE_URL empty in production: fails loudly instead of losing data.
 *
 * Run `npm run db:migrate` to apply migrations to a real database.
 * Kept free of `server-only` so the scripts in /scripts can import it.
 */
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export { schema };

export const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");
export const LOCAL_DB_DIR = path.join(process.cwd(), ".data", "pglite");

/** Which driver a connection string needs. */
export function driverFor(url: string): "neon" | "pg" {
  const forced = process.env.DB_DRIVER;
  if (forced === "neon" || forced === "pg") return forced;
  try {
    return /(^|\.)neon\.tech$/.test(new URL(url).hostname) ? "neon" : "pg";
  } catch {
    return "pg";
  }
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url && driverFor(url) === "neon") {
    const [{ Pool, neonConfig }, { drizzle }, { default: ws }] = await Promise.all([
      import("@neondatabase/serverless"),
      import("drizzle-orm/neon-serverless"),
      import("ws"),
    ]);
    neonConfig.webSocketConstructor = ws; // Node 20 has no global WebSocket
    const pool = new Pool({ connectionString: url });
    pool.on("error", (err: Error) => console.error("[db] idle connection error", err.message));
    return drizzle({ client: pool, schema });
  }
  if (url) {
    const [{ Pool }, { drizzle }] = await Promise.all([import("pg"), import("drizzle-orm/node-postgres")]);
    // A small pool is plenty for one web instance; the smallest Render Postgres allows 100 connections.
    // Idle connections are closed after 10 seconds so a Neon database can go back to sleep.
    const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 });
    // Without a listener, a connection dropped by the database would crash the whole server.
    pool.on("error", (err) => console.error("[db] idle connection error", err.message));
    return drizzle({ client: pool, schema });
  }

  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_DB) {
    throw new Error("DATABASE_URL is not set. Add a Postgres database (see README → Admin & database).");
  }

  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("drizzle-orm/pglite"),
    import("drizzle-orm/pglite/migrator"),
  ]);
  const db = drizzle({ client: new PGlite(LOCAL_DB_DIR), schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return db;
}

const g = globalThis as unknown as { __db?: Promise<Db> };

/** Shared connection (one per server instance, survives dev hot-reloads). */
export function getDb(): Promise<Db> {
  g.__db ??= connect().catch((err: unknown) => {
    g.__db = undefined;
    throw err;
  });
  return g.__db;
}
