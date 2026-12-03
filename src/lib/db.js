import { Pool } from "pg";

const globalForPg = globalThis;

function isLocalConnection(connectionString) {
  return (
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1")
  );
}

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and add your Supabase PostgreSQL connection string."
    );
  }

  if (!globalForPg.__pgPool) {
    globalForPg.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      ssl: isLocalConnection(process.env.DATABASE_URL)
        ? false
        : { rejectUnauthorized: false },
    });
  }

  return globalForPg.__pgPool;
}

export async function query(text, params) {
  const pool = getPool();
  return pool.query(text, params);
}
