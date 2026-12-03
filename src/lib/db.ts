import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };
export const db = globalForPg.pgPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
  max: 5,
});
if (process.env.NODE_ENV !== "production") globalForPg.pgPool = db;

export async function query<T extends Record<string, unknown> = Record<string, unknown>>(text: string, values: unknown[] = []) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum dikonfigurasi. Tambahkan Neon connection string di environment.");
  return db.query<T>(text, values);
}
