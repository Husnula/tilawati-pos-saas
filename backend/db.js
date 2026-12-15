/* ============================================================
   Tilawati Store — backend/db.js
   Koneksi Neon Postgres (pg Pool) + helper query/transaksi.
   ============================================================ */
"use strict";

const { Pool, types } = require("pg");

/* Kolom DATE dikembalikan apa adanya ("2026-12-15"), bukan Date objek,
   supaya JSON tidak bergeser zona waktu. */
types.setTypeParser(1082, (v) => v);

/* .env.local menyimpan sslmode=require. pg v8 memperingatkan mode itu,
   jadi parameter sslmode dibuang dan TLS diatur eksplisit di bawah. */
function cleanConnectionString(raw) {
  if (!raw) return raw;
  const url = new URL(raw);
  url.searchParams.delete("sslmode");
  return url.toString();
}

const connectionString = cleanConnectionString(process.env.DATABASE_URL);
if (!connectionString) {
  throw new Error("DATABASE_URL belum diisi. Jalankan: node --env-file=.env.local ...");
}

const pool = new Pool({
  connectionString,
  max: Number(process.env.PG_POOL_MAX || 5),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  console.error("[db] idle client error:", err.message);
});

async function query(text, params) {
  const started = Date.now();
  const res = await pool.query(text, params);
  const ms = Date.now() - started;
  if (process.env.PG_LOG === "1") {
    console.log(`[db] ${ms}ms · ${res.rowCount} baris · ${text.replace(/\s+/g, " ").slice(0, 90)}`);
  }
  return res;
}

/** Jalankan beberapa query dalam satu transaksi. */
async function tx(fn) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, tx };
