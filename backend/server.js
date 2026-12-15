/* ============================================================
   Tilawati Store — backend/server.js
   Server HTTP minimal (tanpa framework):
     • menyajikan landing page dari folder ../landing di "/"
     • menyajikan prototipe dari folder ../prototype di "/app/"
     • meneruskan /api/* ke backend/api.js (Neon Postgres)

   Pakai: npm start
   ============================================================ */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const api = require("./api");
const { pool } = require("./db");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const LANDING_ROOT = path.resolve(__dirname, "..", "landing");
const APP_ROOT = path.resolve(__dirname, "..", "prototype");
const DEV = process.env.NODE_ENV !== "production";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function safePath(root, pathname) {
  const decoded = decodeURIComponent(pathname);
  const target = path.resolve(root, "." + decoded);
  if (target !== root && !target.startsWith(root + path.sep)) return null;
  return target;
}

async function serveStatic(req, res, url) {
  // /app → /app/ agar aset relatif (styles.css, *.js) tetap benar
  if (url.pathname === "/app") {
    res.writeHead(301, { location: "/app/" + (url.search || "") });
    res.end();
    return;
  }

  const isApp = url.pathname === "/app/" || url.pathname.startsWith("/app/");
  const root = isApp ? APP_ROOT : LANDING_ROOT;
  const rel = isApp ? url.pathname.slice("/app".length) || "/" : url.pathname;

  let filePath = safePath(root, rel);
  if (!filePath) {
    res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    res.end("Path tidak valid");
    return;
  }

  let stat = await fsp.stat(filePath).catch(() => null);
  if (stat && stat.isDirectory()) {
    filePath = path.join(filePath, "index.html");
    stat = await fsp.stat(filePath).catch(() => null);
  }
  // SPA fallback: rute tak dikenal tanpa ekstensi tetap memuat index.html
  if (!stat && !path.extname(filePath)) {
    filePath = path.join(root, "index.html");
    stat = await fsp.stat(filePath).catch(() => null);
  }
  if (!stat) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("404 — berkas tidak ditemukan");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "content-type": MIME[ext] || "application/octet-stream",
    "content-length": stat.size,
    "cache-control": DEV ? "no-store" : "public, max-age=3600",
  });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const started = process.hrtime.bigint();
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    console.log(`${req.method} ${url.pathname} → ${res.statusCode} (${ms.toFixed(1)} ms)`);
  });

  try {
    if (await api.handle(req, res, url)) return;
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "content-type": "text/plain; charset=utf-8", allow: "GET, HEAD" });
      res.end("Metode tidak didukung");
      return;
    }
    await serveStatic(req, res, url);
  } catch (err) {
    console.error("[server]", err);
    if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Kesalahan server: " + err.message);
  }
});

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return null;
}

server.listen(PORT, HOST, async () => {
  console.log("\nTilawati Store — server demo");
  console.log(`  Landing page     : ${LANDING_ROOT}`);
  console.log(`  Aplikasi         : ${APP_ROOT}`);
  console.log(`  Lokal            : http://localhost:${PORT}`);
  console.log(`  Aplikasi         : http://localhost:${PORT}/app/`);
  const lan = lanAddress();
  if (lan) console.log(`  Jaringan/HP      : http://${lan}:${PORT}`);

  try {
    const r = await pool.query("select current_database() as db, count(*)::int as tenants from tenants");
    console.log(`  Neon Postgres    : ${r.rows[0].db} · ${r.rows[0].tenants} tenant terdaftar`);
  } catch (err) {
    console.log(`  Neon Postgres    : ✗ ${err.message}`);
    console.log("                     jalankan: npm run db:migrate -- --reset");
  }
  console.log("");
});

async function shutdown(signal) {
  console.log(`\n${signal} diterima, menutup server...`);
  server.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
