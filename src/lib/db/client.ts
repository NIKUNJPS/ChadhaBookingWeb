/**
 * Database connection.
 *
 * • DATABASE_URL set (Vercel / Neon Postgres): pooled connection over WebSockets, which
 *   supports real transactions. Run `npm run db:migrate` to apply migrations.
 * • DATABASE_URL empty, local development only: an embedded Postgres (PGlite) stored in
 *   `.data/pglite`, migrated automatically on first use — no Docker or install needed.
 *   Only one process can open it at a time, so stop `npm run dev` before running db scripts.
 * • DATABASE_URL empty in production: fails loudly instead of losing data.
 *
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

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const [{ Pool, neonConfig }, { drizzle }, { default: ws }] = await Promise.all([
      import("@neondatabase/serverless"),
      import("drizzle-orm/neon-serverless"),
      import("ws"),
    ]);
    neonConfig.webSocketConstructor = ws; // Node 20 has no global WebSocket
    return drizzle({ client: new Pool({ connectionString: url }), schema });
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
