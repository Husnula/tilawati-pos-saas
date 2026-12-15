/* ============================================================
   Tilawati Store — backend/migrate.js
   Membuat tabel lalu mengisi data demo.

   Pakai:
     npm run db:migrate              (schema + seed, aman diulang)
     npm run db:migrate -- --no-seed (schema saja)
     npm run db:migrate -- --reset   (hapus semua tabel dulu)
   ============================================================ */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pool, tx } = require("./db");

const args = process.argv.slice(2);
const reset = args.includes("--reset");
const withSeed = !args.includes("--no-seed");

function readSql(file) {
  return fs.readFileSync(path.join(__dirname, file), "utf8");
}

const DROP = `
  drop table if exists sale_items cascade;
  drop table if exists sales cascade;
  drop table if exists subscriptions cascade;
  drop table if exists expenses cascade;
  drop table if exists products cascade;
  drop table if exists customers cascade;
  drop table if exists users cascade;
  drop table if exists bank_accounts cascade;
  drop table if exists tenants cascade;
`;

(async () => {
  const started = Date.now();
  console.log(`→ database: ${new URL(process.env.DATABASE_URL).host}`);

  await tx(async (client) => {
    if (reset) {
      console.log("→ reset: menghapus tabel lama");
      await client.query(DROP);
    }
    console.log("→ schema.sql");
    await client.query(readSql("schema.sql"));
    if (withSeed) {
      console.log("→ seed.sql");
      await client.query(readSql("seed.sql"));
    }
  });

  const counts = await pool.query(`
    select 'tenants'      as tabel, count(*) from tenants
    union all select 'users',       count(*) from users
    union all select 'customers',   count(*) from customers
    union all select 'products',    count(*) from products
    union all select 'sales',       count(*) from sales
    union all select 'sale_items',  count(*) from sale_items
    union all select 'expenses',    count(*) from expenses
    union all select 'subscriptions', count(*) from subscriptions
  `);

  console.log("\nRingkasan isi database:");
  for (const row of counts.rows) {
    console.log(`  ${row.tabel.padEnd(15)} ${String(row.count).padStart(5)}`);
  }
  console.log(`\n✓ selesai dalam ${Date.now() - started} ms`);
  await pool.end();
})().catch(async (err) => {
  console.error("\n✗ migrasi gagal:", err.message);
  if (err.position) console.error("  posisi:", err.position);
  if (err.detail) console.error("  detail:", err.detail);
  await pool.end().catch(() => {});
  process.exit(1);
});
