/** Loads .env.local / .env for the db scripts (Next.js does this for the app itself). */
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // file missing — fine
  }
}

export const usingLocalDb = !process.env.DATABASE_URL;

export function describeTarget(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return "local embedded database (.data/pglite)";
  try {
    return `Postgres at ${new URL(url).host}`;
  } catch {
    return "Postgres (DATABASE_URL)";
  }
}
