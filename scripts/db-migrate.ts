/**
 * Applies the SQL migrations in /drizzle.   npm run db:migrate
 * Safe to run repeatedly (already-applied migrations are skipped). On Vercel, run it as part
 * of the build command (`npm run db:migrate && npm run build`); on Render, render.yaml runs it
 * as the pre-deploy command.
 * Uses Neon's direct connection (DATABASE_URL_UNPOOLED, set by the Vercel integration) when
 * present, since schema changes shouldn't go through the connection pooler.
 */
import { describeTarget } from "./_env";
import { driverFor, getDb, MIGRATIONS_DIR } from "@/lib/db/client";

async function main() {
  console.log(`Migrating ${describeTarget()} …`);
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (url && driverFor(url) === "neon") {
    const [{ Pool, neonConfig }, { drizzle }, { migrate }, { default: ws }] = await Promise.all([
      import("@neondatabase/serverless"),
      import("drizzle-orm/neon-serverless"),
      import("drizzle-orm/neon-serverless/migrator"),
      import("ws"),
    ]);
    neonConfig.webSocketConstructor = ws;
    const pool = new Pool({ connectionString: url });
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_DIR });
    await pool.end();
  } else if (url) {
    const [{ Pool }, { drizzle }, { migrate }] = await Promise.all([
      import("pg"),
      import("drizzle-orm/node-postgres"),
      import("drizzle-orm/node-postgres/migrator"),
    ]);
    const pool = new Pool({ connectionString: url, max: 1 });
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_DIR });
    await pool.end();
  } else {
    await getDb(); // the local database migrates itself on connect
  }
  console.log("Done.");
}

main().then(
  () => process.exit(0), // the embedded local database would otherwise keep Node running
  (err: unknown) => {
    console.error(err);
    process.exit(1);
  },
);
