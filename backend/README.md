# Backend minimal — Tilawati Store

Server Node.js tanpa framework (`node:http` + `pg`) yang:

1. **Menyajikan landing page** dari `../landing` di URL utama `/`.
2. **Menyajikan prototipe aplikasi** dari `../prototype` di `/app/`.
3. **Terhubung ke Neon Postgres** dan menyediakan REST API di `/api/*`.

## Menjalankan

Dari folder root proyek (`25. TILAWATI-V2`):

```bash
npm install                # sekali saja (butuh paket pg)
npm run db:migrate         # buat tabel + isi data demo (aman diulang)
npm start                  # landing: http://localhost:3000  ·  aplikasi: /app/
```

Varibel diambil dari `.env.local` lewat `--env-file-if-exists` (lihat `.env.example`).
Butuh Node.js ≥ 22.

| Perintah | Fungsi |
| --- | --- |
| `npm start` | Jalankan server (prototipe + API) |
| `npm run dev` | Sama, dengan auto-restart saat file backend berubah |
| `npm run db:migrate` | Terapkan `schema.sql` + `seed.sql` |
| `npm run db:migrate -- --no-seed` | Skema saja |
| `npm run db:migrate -- --reset` | Hapus semua tabel lalu buat ulang + seed |

## Isi folder

| Berkas | Fungsi |
| --- | --- |
| `server.js` | HTTP server: landing di `/`, prototipe di `/app/`, teruskan `/api/*` |
| `api.js` | Router + seluruh endpoint REST |
| `db.js` | Pool `pg` ke Neon, helper `query()` dan `tx()` |
| `schema.sql` | Tabel multi-tenant: tenants, bank_accounts, users, customers, products, sales, sale_items, expenses, subscriptions |
| `seed.sql` | Data demo Toko Kitab Al-Hikmah (Sidoarjo) |
| `migrate.js` | Penjalan schema + seed |

## Endpoint

Semua respons JSON. Tanpa autentikasi (prototipe/demo) — **jangan dibuka publik sebelum ada sesi & otorisasi**.

### Sistem
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/api/health` | Cek koneksi DB (nama db, versi, latensi) |
| GET | `/api/plans` | Katalog paket Basic / Lengkap |

### Tenant
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/api/tenants` | Daftar semua tenant + ringkasan |
| GET | `/api/tenant/:slug` | Identitas cabang, rekening, pengguna, langganan, modul, statistik |
| PATCH | `/api/tenant/:slug` | Ubah `name`, `city`, `plan`, `status`, `modules`, dll. |
| GET | `/api/tenant/:slug/stats` | Penjualan hari ini, 7 hari terakhir, stok menipis, produk terlaris |

### Produk & penjualan
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/api/tenant/:slug/products?q=&limit=` | Cari daftar produk |
| POST | `/api/tenant/:slug/products` | Tambah/ubah produk (upsert by `sku`) |
| GET | `/api/tenant/:slug/sales?limit=` | Riwayat penjualan + item |
| POST | `/api/tenant/:slug/sales` | Catat penjualan (transaksi: nomor nota, item, potong stok) |
| GET | `/api/tenant/:slug/subscriptions` | Riwayat tagihan langganan |

Contoh catat penjualan:

```bash
curl -X POST http://localhost:3000/api/tenant/al-hikmah/sales \
  -H "content-type: application/json" \
  -d '{"customer_code":"c-umum","items":[{"sku":"TLW-001","qty":5}]}'
```

Stok produk `barang` otomatis berkurang; stok kurang → `409`, SKU tak ada → `400`.
Nomor nota dibuat otomatis: `ALH/YYYYMM/####`.

## Jembatan ke prototipe

`prototype/api.js` (dimuat terakhir di `index.html`) memanggil `GET /api/tenant/al-hikmah`
saat prototipe dibuka lewat `http://`. Bila berhasil:

- `TENANT` (nama, kota, paket, status, modul) diisi dari database;
- topbar menampilkan lencana **Live DB**;
- `window.LIVE` berisi data tenant, rekening, langganan, dan statistik.

Bila server mati atau prototipe dibuka via `file://`, jembatan diam dan prototipe
tetap berjalan penuh dengan data demo lokal.

## Belum ada (langkah berikutnya)

- Autentikasi/sesi (saat ini API terbuka; prototipe masih login demo di sisi klien)
- Otorisasi per peran & pembatasan paket di sisi server
- CRUD pelanggan, pengeluaran, pengguna, rekening
- Pembayaran langganan (Midtrans/Xendit) + webhook perpanjangan
- Migrasi data prototipe (localStorage/demo) ke API
