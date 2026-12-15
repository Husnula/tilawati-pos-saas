/* ============================================================
   build-site.js
   Menyusun satu folder statis untuk deploy gabungan:

     dist/
       index.html, styles.css, landing.js, assets/   ← landing (URL utama)
       app/ ...                                      ← prototipe (URL /app/)

   Pakai: npm run build:site
   ============================================================ */
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const landing = path.join(root, "landing");
const prototype = path.join(root, "prototype");

const LANDING_FILES = ["index.html", "styles.css", "landing.js", "assets"];
const APP_FILES = [
  "index.html",
  "styles.css",
  "util.js",
  "data.js",
  "plan.js",
  "views-dashboard.js",
  "views-kasir.js",
  "views-produk.js",
  "views-stok.js",
  "views-pelanggan.js",
  "views-laporan.js",
  "views-invoice.js",
  "views-keuangan.js",
  "views-pengaturan.js",
  "views-platform.js",
  "ui.js",
  "events.js",
  "api.js",
  "assets",
];

function copy(list, from, to) {
  for (const name of list) {
    const src = path.join(from, name);
    if (!fs.existsSync(src)) throw new Error("Berkas tidak ditemukan: " + src);
    fs.cpSync(src, path.join(to, name), { recursive: true });
  }
}

function emptyDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 150,
    });
  }
}

emptyDir(dist);
fs.mkdirSync(dist, { recursive: true });

copy(LANDING_FILES, landing, dist);
fs.mkdirSync(path.join(dist, "app"), { recursive: true });
copy(APP_FILES, prototype, path.join(dist, "app"));

// Jangan indeks versi statis prototipe dari mesin pencari.
fs.writeFileSync(
  path.join(dist, "robots.txt"),
  "User-agent: *\nAllow: /\nDisallow: /app/\n"
);

// Halaman 404 sederhana agar rute tak dikenal tidak menyamar sebagai beranda.
fs.writeFileSync(
  path.join(dist, "404.html"),
  `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Halaman tidak ditemukan — Tilawati Store</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center;
        background: #04140e; color: #f7f9f8;
        font-family: "Instrument Sans", "Segoe UI", system-ui, sans-serif; text-align: center; }
      main { padding: 32px; }
      h1 { font-size: 64px; margin: 0 0 8px; letter-spacing: -0.04em; }
      p { color: #a7f3d0; margin: 0 0 24px; }
      a { display: inline-block; padding: 12px 22px; border-radius: 12px;
        background: #ffd236; color: #04140e; font-weight: 600; text-decoration: none; }
    </style>
  </head>
  <body>
    <main>
      <h1>404</h1>
      <p>Halaman yang Anda cari tidak ada.</p>
      <a href="/">Kembali ke beranda</a>
    </main>
  </body>
</html>
`
);

// Pastikan /app selalu berakhiran garis miring agar aset relatif benar.
fs.writeFileSync(path.join(dist, "_redirects"), "/app /app/ 301\n");

function count(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    return n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1);
  }, 0);
}

console.log("dist siap · " + count(dist) + " berkas");
console.log("  " + path.join(dist, "index.html"));
console.log("  " + path.join(dist, "app", "index.html"));
