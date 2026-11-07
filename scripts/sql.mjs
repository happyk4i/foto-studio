// Jalankan file SQL sekali pakai terhadap database Supabase (butuh SUPABASE_DB_URL).
// Dipakai untuk operasi data/ops yang bukan migration.
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
const file = process.argv[2];
if (!url) throw new Error("SUPABASE_DB_URL belum diisi");
if (!file) throw new Error("Pemakaian: node scripts/sql.mjs <file.sql>");

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
const result = await client.query(readFileSync(file, "utf8"));
const results = Array.isArray(result) ? result : [result];
console.log("ok:", results.map((r) => `${r.command}(${r.rowCount ?? 0})`).join(", "));
await client.end();
