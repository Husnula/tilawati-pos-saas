# Landing page — Tilawati Store

Halaman pemasaran statis (HTML + CSS + JS, tanpa build step) yang tampil di URL utama `/`
saat server backend dijalankan.

| Berkas | Isi |
| --- | --- |
| `index.html` | Struktur halaman: hero, masalah, solusi, fitur, demo, persona, harga, FAQ, CTA, footer |
| `styles.css` | Token warna & tipografi dari design system prototipe, ditata ulang untuk halaman pemasaran |
| `landing.js` | Menu mobile, dialog trial, validasi, dan pembuatan pesan WhatsApp |
| `assets/` | Logo + tangkapan layar asli dari prototipe (`dashboard.png`, `kasir.png`) |
| `../landing-copy.md` | Draft copy lengkap + catatan implementasi |

## Menjalankan

Dari root proyek:

```bash
npm start
# landing : http://localhost:3000/
# aplikasi: http://localhost:3000/app/
```

Bisa juga dibuka langsung (`file://`) untuk pratinjau tampilan; tautan `/app` baru bekerja saat lewat server.

## Sebelum publish

1. **Nomor WhatsApp** — ganti `WA_NUMBER` di baris atas `landing.js`
   (format internasional tanpa `+`, mis. `6281234567890`).
2. **Domain** — ganti `https://tilawatistore.id/` di `<link rel="canonical">`, `og:url`,
   dan `og:image` pada `index.html`, serta alamat email di bagian FAQ/footer.
3. **PPN** — harga saat ini ditulis "belum termasuk PPN"; sesuaikan bila sudah termasuk.
4. **Tangkapan layar** — `assets/dashboard.png` dan `kasir.png` dibuat dari data demo
   (Toko Kitab Al-Hikmah). Perbarui bila tampilan aplikasi berubah.
5. **Deploy** — landing harus menjadi root situs dan prototipe berada di subfolder `/app`.
   Untuk Cloudflare Pages/Netlify, unggah hasil gabungan `landing/` (root) + `prototype/`
   (subfolder `app/`), atau jalankan server Node di VPS/Render.

## Deploy gabungan (Cloudflare Pages)

Sudah live sebagai proyek **`tilawati-store`**:

| URL | Isi |
| --- | --- |
| https://tilawati-store.pages.dev/ | Landing page |
| https://tilawati-store.pages.dev/app/ | Prototipe aplikasi |

Redeploy dari root proyek (butuh `npx wrangler login` sekali saja):

```bash
npm run deploy
# = npm run build:site && wrangler pages deploy dist --project-name tilawati-store
```

`scripts/build-site.js` menyusun `dist/` (28 berkas): landing di root, prototipe di
`app/`, plus `_redirects` (`/app` → `/app/`), `404.html`, dan `robots.txt` yang
memblokir `/app/` dari indeks mesin pencari.

Catatan: deploy statis ini **tidak** membawa backend `/api/*`. Di URL publik,
prototipe berjalan penuh dengan data demo lokal dan lencana Live DB tidak muncul —
persis perilaku offline-nya. Backend Neon tetap berjalan lewat `npm start` lokal
sampai API benar-benar dipindah ke server publik.

## Catatan desain

- Tidak memakai testimoni, jumlah pengguna, atau angka omzet fiktif. Strip di bawah hero
  berisi fakta produk (format nota, tier harga, pemisahan data, perangkat).
- Modul Pembagian Saham **tidak** ditampilkan di halaman ini; add-on tersebut hanya
  ditawarkan manual dan tetap ada di produk + panel superadmin.
- Semua tombol trial membuka dialog singkat → pesan terformat dikirim ke WhatsApp.
  Belum ada pendaftaran otomatis; alur ini yang paling jujur untuk tahap sekarang.
