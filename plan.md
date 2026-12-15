# Tilawati POS — Rencana Proyek

**Sistem penjualan & distribusi Cabang Tilawati**

| | |
|---|---|
| Versi | 1.2 — draf untuk persetujuan |
| Tanggal | 9 Desember 2026 |
| Disusun untuk | Pengurus / Direktur & Admin Cabang (Bagus) |
| Sumber | `Kuesioner Kebutuhan Aplikasi POS (Jawaban).xlsx`, `(2026) DAFTAR HARGA CAB, KPA, UNIT per JUNI 2026.xlsx`, `pembagian saham.jpeg`, `logo.png`, `cabang tuban.png`, referensi visual tilawati.org |
| Dokumen terkait | `prd.md`, `wireframes.md`, `design_system.md`, `rencana-pemilik-saham-dan-kas.md` |
| Revisi 1.1 | 7 Des 2026 — lokasi pilot menjadi **Cabang Tuban**; hosting **Cloudflare Pages**; **Pengurus mobile-first** |
| Revisi 1.2 | 9 Des 2026 — peran **Pemilik Saham**; modul **Pengeluaran & Buku Kas**; **pembagian laba bersih per triwulan** (tanpa cadangan, tabel terbuka) |

> **Ringkasan 30 detik.** Membangun aplikasi web POS untuk **Cabang Tilawati Tuban**: kasir memindai barcode, sistem memilih harga sesuai jenis pembeli (eceran / RPQ / Lembaga), menghitung diskon bertingkat dan Dana Pembinaan, mencatat pembayaran per rekening, memotong stok, mencetak faktur A4/A5 dan struk thermal, serta menyajikan laporan laba kotor dan hak fee RPQ tanpa Excel. Di atasnya, cabang mencatat **pengeluaran dan buku kas** sehingga **laba bersih** dapat dihitung, lalu dibagi ke **6 pemilik saham (32 lembar)** setiap **triwulan** tanpa cadangan. Pengurus & pemilik memantau dari ponsel, kasir bekerja dari laptop. Target rilis operasional: **24 Desember 2026** dengan 2 developer; alternatif 1 developer: **8 Januari 2027**.

---

## 1. Konteks

Pesantren Al-Qur'an Nurul Falah Surabaya memproduksi dan mendistribusikan produk Tilawati melalui Cabang, RPQ (tingkat kecamatan), dan Lembaga/TPQ. Aplikasi ini dipakai oleh **Cabang Tilawati Tuban** — bukan Pusat — dengan alamat **Jl. Samosir DD7, Perum Mondokan Santoso, Tuban** dan telepon **0813-3072-1658**. Barang diterima dari Pusat (Nurul Falah Surabaya), lalu dijual Cabang ke RPQ dan Lembaga di wilayah Tuban. Saat ini pencatatan harga, diskon, stok, dan bagi hasil dilakukan manual di Excel dan kartu stok kertas. Volume transaksi relatif kecil (**10–20 nota per bulan**), tetapi setiap nota melibatkan empat tingkat harga, diskon berbasis kuantitas, Dana Pembinaan, beberapa rekening bank, dan bagi hasil RPQ. Artinya: **risiko utamanya bukan kecepatan, melainkan salah hitung, stok tidak cocok, dan laporan yang tidak dapat direkonsiliasi.**

### 1.1 Temuan dari dua file Excel

| # | Temuan | Bukti di file | Implikasi untuk aplikasi |
|---|---|---|---|
| 1 | Empat tingkat harga per produk: **HET (eceran), CABANG (modal), RPQ, LEMBAGA** | Sheet `CABANG`, kolom `HET / CABANG / RPQ / LEMBAGA` | Harga tidak boleh satu kolom; perlu tabel harga per tier + riwayat berlaku |
| 2 | Diskon tambahan berbasis kuantitas, berbeda per item | 32 dari 67 item punya aturan `> 20` s/d `> 2.000` eks, nilai 4–5% atau nominal Rp3.000/Rp5.000 | Mesin diskon per item (ambang qty, persen/nominal), disarankan sistem dan dikonfirmasi kasir |
| 3 | Dana Pembinaan 3% / 5% / nominal Rp500–1.000 | 35 item punya kolom Dana Pembinaan | Baris terpisah di faktur, bukan diskon, bukan omzet barang |
| 4 | Baris seri memakai *merged cells* (30 baris lanjutan) dan 3 SKU belum lengkap | Tilawati Peraga 2–6, Tilawati 2–6, Kitabati 2–5 memakai merge vertikal; Panduan 7 Lagu & Al-Qur'an Hafalan (tanpa Lembaga), Songkok Tilawati (hanya Cabang) | Parser impor Excel wajib mengurai *merged cells*; 3 SKU dilengkapi sebelum impor |
| 5 | Katalog campuran buku, seragam, alat peraga, lisensi digital, dan jasa | Batik, sarung, songkok, KEY Android, pendaftaran penataran | Produk bertipe `barang` / `jasa` / `non-stok`, bukan semua bersaldo |
| 6 | 6 item hanya punya harga nominal tanpa HET | Batik Santri/Guru, Sarung, Songkok, KEY Android | Tier harga boleh kosong; kasir diblokir jika tier yang dipakai belum diisi |
| 7 | Ada 20 kecamatan RPQ, tetapi tidak ada akun RPQ | Jawaban Q16: aplikasi hanya untuk admin/kasir Cabang | RPQ diperlakukan sebagai **pelanggan + penerima fee**, bukan pengguna |
| 8 | Volume rendah, akurasi tinggi | 10–20 nota/bulan | Optimalkan validasi, jejak audit, dan laporan; bukan throughput |
| 9 | Kebutuhan cetak ganda | Faktur A4/setengah A4 + struk thermal 58/80 mm | Satu transaksi, tiga format cetak, nomor dokumen sama |
| 10 | Belum ada data awal, hosting, maupun domain | Jawaban Q22–Q24 | Sertakan pekerjaan migrasi, penyiapan domain, dan pelatihan dalam proyek |
| 11 | Nama file menyebut `KPA`, tetapi sheet hanya `CABANG` dan `RPQ` | Struktur workbook | Perlu konfirmasi apakah KPA = RPQ atau tingkatan lain |

### 1.2 Masalah yang diselesaikan

1. **Salah tier harga.** Kasir harus mengingat harga berbeda untuk eceran, RPQ, dan Lembaga.
2. **Diskon rawan salah.** Ambang qty bercampur format persen, desimal, dan nominal.
3. **Kartu stok ganda.** Kartu kertas dan catatan penjualan tidak selalu sinkron.
4. **Bagi hasil RPQ manual.** Fee 5% dihitung dan direkap terpisah per kecamatan.
5. **Laporan lambat.** Laba kotor, Dana Pembinaan, dan rekening bank direkap ulang dari Excel.
6. **Bukti transaksi tidak konsisten.** Sebagian nota digital, sebagian struk, sebagian tulisan tangan.
7. **Laba bersih & pembagian saham manual.** Pengeluaran tidak tercatat, laba bersih tidak dapat dihitung, dan pembagian ke 6 pemilik saham dihitung tangan.
8. **Pemilik tidak punya angka sendiri.** Tiap pemilik tidak tahu hak triwulannya tanpa meminta rekap ke Admin.

---

## 2. Tujuan & ukuran keberhasilan

### 2.1 Tujuan produk

| Tujuan | Ukuran keberhasilan (30 hari pertama) |
|---|---|
| Satu sumber kebenaran transaksi | 100% penjualan tercatat di aplikasi; tidak ada nota yang hanya ada di kertas |
| Harga & diskon otomatis | 0 komplain salah harga tier; 0 selisih perhitungan diskon yang ditemukan saat audit |
| Stok akurat | Selisih opname ≤ 1% dari total unit; kartu stok dapat ditelusuri per dokumen |
| Kas & bank tertib | 100% transaksi transfer memiliki rekening tujuan; rekap per rekening cocok dengan mutasi |
| Bagi hasil transparan | Rekap fee RPQ per kecamatan tersedia < 1 menit, tanpa hitung manual |
| Laporan siap pakai | Laba kotor, Dana Pembinaan, dan barang terlaris dapat diunduh kapan saja |
| Laba bersih terhitung | Laba bersih per triwulan = jumlah laba kotor − seluruh pengeluaran posted, tanpa selisih antar-rekap |
| Pembagian saham transparan | Hak tiap pemilik tampil di akunnya dalam < 1 menit setelah periode ditutup; Σ hak = laba bersih tepat |
| Adopsi | 3 pengguna aktif (Kasir, Admin, Pengurus) + 6 pemilik saham; kasir baru mampu transaksi setelah 15 menit pelatihan; **Pengurus & pemilik membuka dashboard dari ponsel minimal 3×/minggu** |

### 2.2 Prinsip produk

- **Cepat di kasir, ketat di belakang.** Input transaksi minimal; validasi dan jejak audit kuat.
- **Sistem menyarankan, manusia memutuskan.** Diskon qty dihitung otomatis lalu dikonfirmasi kasir (sesuai jawaban Q8).
- **Nominal tidak boleh "kira-kira".** Semua pembulatan, basis pajak/dana, dan fee harus dapat dijelaskan di layar.
- **Satu transaksi = satu dokumen = satu jejak stok.** Tidak ada mutasi stok tanpa referensi.
- **Jangan bangun yang belum dipakai.** Volume 10–20 nota/bulan; fitur akuntansi penuh dan portal RPQ ditunda.

---

## 3. Ruang lingkup

### 3.1 MVP (P0) — wajib saat go-live

| Modul | Isi |
|---|---|
| Autentikasi & peran | Login, 5 peran (Kasir, Admin, Pengurus, Pemilik Saham, Vendor), sesi, reset kata sandi |
| Dashboard | Ringkasan hari ini, stok minimum, tagihan/fee terbaru, pintasan; **mobile-first untuk Pengurus**; **dashboard pemilik saham** |
| Master produk | CRUD produk, kategori, satuan, barcode, tipe barang/jasa/non-stok, stok minimum |
| Daftar harga | 4 tier + riwayat berlaku, diskon qty bertingkat, Dana Pembinaan per item, impor Excel |
| Pelanggan | Umum, Lembaga/TPQ, RPQ; wilayah kecamatan; kontak WhatsApp |
| Kasir | Pencarian/scan barcode, keranjang, tier otomatis, diskon, Dana Pembinaan, tahan transaksi |
| Pembayaran | Tunai & transfer; rekening BRI/BSI/Mandiri wajib dipilih; kembalian |
| Faktur | Nomor otomatis, A4/A5, struk thermal 58/80 mm, cetak ulang bertanda SALINAN, kirim WhatsApp |
| Stok | Penerimaan dari Pusat, kartu stok, opname, retur jual/rusak, peringatan stok minimum |
| Fee RPQ | Pencatatan fee 5% per nota Lembaga, rekap per kecamatan/RPQ |
| Laporan | Penjualan harian, rekap rekening, laba kotor, Dana Pembinaan, fee RPQ, barang terlaris, pergerakan stok |
| Pengeluaran & Buku Kas | Catat pengeluaran berkategori dengan bukti, posting/void beralasan; buku kas per rekening; laba bersih per periode |
| Keuntungan & pembagian saham | Master 6 pemilik (32 lembar), tutup periode **triwulan**, hitung hak proporsional dari laba bersih, tandai dibayar; halaman "Keuntungan Saya" + tabel semua pemilik |
| Pengaturan & audit | Profil perusahaan, rekening, pengguna, log aktivitas, pembatalan nota |

### 3.2 P1 — setelah operasional stabil (4–8 minggu)

- Piutang/tempo dan pembayaran sebagian (perlu konfirmasi, lihat §4 A-03).
- Kirim PDF otomatis via WhatsApp Business API (MVP hanya teks + PDF diunduh).
- Split payment (tunai + transfer dalam satu nota).
- Cetak label barcode untuk produk baru.
- Pendaftaran peserta penataran/sertifikasi dengan data peserta.
- QRIS / payment gateway.
- Dashboard tren penjualan dan margin per kategori.
- Transfer stok antar cabang dan multi-cabang.

### 3.3 Di luar lingkup

- Akuntansi penuh (jurnal umum, neraca, pajak). Buku Kas dan laporan laba bersih **bukan** neraca — hanya arus kas operasional cabang.
- Toko online / katalog publik.
- Aplikasi native Android/iOS.
- Portal login untuk 20 RPQ.
- Modus offline penuh (internet cabang dinyatakan stabil).
- Pengelolaan modal/penjualan saham (transfer antar-pemilik, saham baru) — di luar MVP; master saham hanya data awal.

### 3.4 Asumsi yang harus dikonfirmasi sebelum Sprint 1

| ID | Asumsi | Dampak jika salah |
|---|---|---|
| A-01 | Rilis pertama untuk **Cabang Tilawati Tuban**, skema data siap multi-cabang | Perlu penambahan filter cabang & hak akses |
| A-02 | Kolom `CABANG` di Excel = harga modal cabang; laba kotor = harga jual − kolom ini | Angka laba kotor berubah |
| A-03 | Transaksi hanya **tunai/transfer**, tanpa tempo/piutang | Perlu modul piutang & aging |
| A-04 | Dana Pembinaan dihitung dari nilai baris **setelah diskon**, ditagihkan sebagai baris terpisah | Total faktur & rekap dana berubah |
| A-05 | Fee RPQ 5% dihitung dari subtotal Lembaga setelah diskon, bukan termasuk Dana Pembinaan | Fee per kecamatan berubah |
| A-06 | "Setengah A4" = **A5 portrait** | Perlu layout cetak tambahan |
| A-07 | Diskon qty memakai aturan **lebih besar dari** (`>`), bukan `≥`, dan tidak digabung antar-ambang | Perbedaan tipis pada qty pas ambang |
| A-08 | Impor Excel mengurai *merged cells* seri; 3 SKU dengan kolom harga kosong dilengkapi Admin sebelum go-live | 3 SKU tidak bisa dijual di tier yang kosong |
| A-09 | Nomor faktur mengikuti pola `TBN/YYYYMM/0001` (kode Cabang Tuban) | Menyesuaikan format lama |
| A-10 | Pengurus hanya membaca & mengunduh, tidak mengubah transaksi | Perlu alur approval |
| A-11 | Pengurus mengakses aplikasi terutama dari **ponsel**; Kasir & Admin dari laptop | Tata letak, ukuran target sentuh, dan laporan harus mobile-first |
| A-12 | **Basis pembagian = laba bersih** (omzet neto − HPP − pengeluaran posted), **tanpa cadangan**, porsi per lembar ÷ 32 lembar | Angka dividen berubah |
| A-13 | **Periode pembagian = triwulan** (Jan–Mar, Apr–Jun, Jul–Sep, Okt–Des); laporan & pembagian dibuat bersama paling lambat 30 hari setelah tutup | Jadwal tutup buku & beban kerja berubah |
| A-14 | **Tabel pemilik terbuka**: semua pemilik/ pengurus dengan akses sah melihat nama, lembar, %, dan nominal semua pemilik | Perubahan kebijakan privasi data |
| A-15 | **Bagus AR berperan ganda** (pemilik 10 lembar + Admin Cabang) memakai **akun/peran terpisah**; hak tidak digabung otomatis | Perlu manajemen akun ganda |
| A-16 | HPP penjualan memakai snapshot kolom `CABANG`; pembayaran kas ke Pusat dicatat sebagai pengeluaran di Buku Kas — mengukur laba vs arus kas, **tidak dipotong dua kali** | Laba bersih berubah jika perlakuan berbeda |
| A-17 | **Rugi periode tidak dibagi dan tidak dimajukan (no carry-forward)**; hak pemilik Rp0 dan modal saham tetap | Perilaku periode rugi & ekspektasi pemilik |

> **Catatan kritis:** target "minggu depan siap" tidak realistis untuk seluruh lingkup kuesioner. Yang bisa dicapai dalam 7 hari adalah **demo alur** (katalog, transaksi, faktur). Operasional penuh membutuhkan 2 minggu dengan 2 developer. Lihat §7.

---

## 4. Keputusan produk

| ID | Keputusan | Alasan |
|---|---|---|
| D-01 | **Tilawati POS** sebagai nama kerja; logo Tilawati + deskriptor "Cabang Tuban" | Konsisten dengan brand, tidak membuat brand baru |
| D-02 | Kasir memilih **jenis pelanggan**, bukan harga. Tier mengikuti otomatis | Menghilangkan kesalahan tier |
| D-03 | Harga tidak dapat diedit bebas oleh kasir; hanya Admin, dengan alasan & audit | Menjaga integritas harga |
| D-04 | Diskon qty dihitung sistem, kasir mengonfirmasi satu klik | Sesuai Q8, tetapi mengurangi salah hitung |
| D-05 | Dana Pembinaan tampil sebagai baris positif terpisah di faktur | Sesuai Q9 "ditambahkan terpisah" |
| D-06 | Ongkos kirim **tidak** masuk faktur | Sesuai Q12 "dibayar terpisah" |
| D-07 | Stok tidak boleh minus; koreksi hanya lewat opname/retur | Mencegah penjualan fiktif |
| D-08 | Nota yang sudah terbit tidak dapat diedit; koreksi lewat pembatalan atau retur | Jejak audit |
| D-09 | Fee RPQ dicatat sebagai kewajiban, bukan pengurang omzet di faktur | Faktur pembeli tetap bersih |
| D-10 | Cetak memakai browser (print CSS), bukan aplikasi desktop | Tanpa instalasi, mendukung A4/A5/thermal |
| D-11 | Kirim WhatsApp memakai tautan `wa.me` + PDF terunduh | Tanpa biaya API; batasan dijelaskan ke pengguna |
| D-12 | Tema terang untuk area kerja; sidebar hijau gelap sebagai penanda brand | Fokus lama di layar, kontras dokumen cetak |
| D-13 | Hosting di **Cloudflare Pages** (OpenNext + Workers runtime), bukan Vercel | Diminta pemilik; satu platform dengan DNS/TLS/CDN |
| D-14 | Database Neon diakses lewat **Cloudflare Hyperdrive** (pooled TCP) | Transaksi checkout butuh koneksi interaktif, bukan per-request |
| D-15 | **Pengurus mobile-first**; Kasir/Admin desktop-first | Pengurus memantau dari ponsel, kasir butuh scanner & printer |
| D-16 | **Pemilik Saham** adalah peran baca-saja terpisah; akun ganda diperbolehkan (mis. Bagus: Admin + Pemilik) | Hak tidak tercampur; mudah dicabut |
| D-17 | Pembagian laba memakai **laba bersih tanpa cadangan** dan **periode triwulan** | Sesuai keputusan pemilik; menutup utang pembagian tepat waktu |
| D-18 | Hak rupiah dihitung dari porsi lembar (lembar ÷ 32) lalu dibulatkan per baris; selisih pembulatan diserahkan ke pemilik porsi terbesar agar Σ = laba bersih | Tidak ada selisih 1 rupiah yang tidak jelas |
| D-19 | Tabel pembagian **ditampilkan terbuka** kepada pemilik yang login | Transparansi antar-pemilik |
| D-20 | Pengeluaran **tidak dapat dihapus setelah posted**; hanya void beralasan | Menjaga laba bersih dapat diaudit |

---

## 5. Arsitektur & teknologi

### 5.1 Pilihan stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 | Satu bahasa, render cepat, print CSS mudah |
| Komponen | Radix UI primitives + komponen internal (bukan tema default) | Aksesibilitas tanpa tampilan generik |
| Ikon | Phosphor Icons, stroke 1.5 | Konsisten, lengkap untuk operasional |
| Form & validasi | React Hook Form + Zod | Validasi klien & server satu skema |
| Tabel | TanStack Table | Sortir/filter/ekspor pada 67+ SKU dan laporan |
| Grafik | Recharts (hanya dashboard) | Ringan, SVG, mudah diwarnai sesuai token |
| Backend | Next.js Route Handlers / Server Actions (Node.js runtime via OpenNext) | Tidak perlu service terpisah untuk 10 pengguna |
| Database | PostgreSQL (Neon) + Drizzle ORM, diakses via Cloudflare Hyperdrive | Transaksi stok atomik, migrasi berversi, koneksi terkelola |
| Auth | Auth.js credentials + Argon2id (`hash-wasm`) | Kontrol penuh; hash WASM karena Workers tidak mendukung modul native |
| Cetak | HTML + `@media print` (A4/A5), CSS 58/80 mm | Satu sumber data untuk semua format |
| Berkas | Cloudflare R2 (opsional: lampiran nota & arsip ekspor) | Satu platform, tanpa biaya egress |
| Hosting | **Cloudflare Pages** + Neon, region Singapura | Diminta pemilik; edge cache + latensi rendah dari Tuban |
| Deploy | OpenNext (`@opennextjs/cloudflare`), build dari Git | Mendukung App Router di Workers runtime |
| Monitoring | Cloudflare Workers Logs + Web Analytics + alert error | Deteksi kegagalan transaksi tanpa vendor tambahan |

### 5.2 Diagram sistem

```text
┌────────────────────────────┐        ┌──────────────────────────────┐
│ Klien                      │        │ Cloudflare Pages             │
│ - Kasir / Admin: laptop    │ HTTPS  │ - UI + Server Actions        │
│ - Pengurus: ponsel         │◄──────►│ - Auth & RBAC                │
│ - Scanner barcode (HID)    │        │ - Mesin harga & stok         │
│ - Printer A4 / thermal     │        └──────────────┬───────────────┘
└────────────────────────────┘                       │ Hyperdrive
                                                     │ (pooled TCP)
                                      ┌──────────────▼───────────────┐
                                      │ Neon PostgreSQL              │
                                      │ - master, harga, transaksi   │
                                      │ - stok, fee, audit           │
                                      │ - backup harian (PITR)       │
                                      └──────────────┬───────────────┘
                                                     │
                                      ┌──────────────▼───────────────┐
                                      │ Cloudflare R2 (opsional)     │
                                      │ - arsip ekspor & lampiran    │
                                      └──────────────────────────────┘
```

### 5.3 Keputusan teknis penting

- **Runtime Cloudflare**: seluruh server code berjalan di Node.js runtime melalui OpenNext (`nodejs_compat`), bukan Edge-only. Jangan memakai API Node yang tidak tersedia atau modul native.
- **Koneksi database**: Neon diakses lewat Hyperdrive (TCP terpool) dengan Drizzle, bukan koneksi baru per request. Transaksi checkout memakai satu transaksi interaktif.
- **Hashing**: Argon2id via `hash-wasm`; modul native seperti `argon2` tidak dapat dipakai di Workers.
- **Build & rollback**: setiap push membangun preview Pages; produksi memakai deployment yang dapat di-rollback satu klik. Migrasi DB dijalankan terpisah sebelum deploy.
- **Aset cetak**: PDF/faktur dihasilkan dari HTML di browser; tidak perlu worker PDF terpisah.
- **Barcode scanner** diperlakukan sebagai keyboard (HID). Input pencarian selalu fokus; karakter Enter menambah barang. Scan ganda < 300 ms diabaikan.
- **Nomor faktur** dibuat dalam transaksi database dengan tabel counter per cabang/periode, bukan `MAX()+1` (menghindari duplikasi saat dua kasir bersamaan).
- **Snapshot harga** disimpan di baris nota (harga tier, diskon, modal, rate dana, fee) agar nota lama tidak berubah saat harga diperbarui.
- **Stok** dihitung dari ledger `stock_movements`; kolom saldo pada produk hanyalah cache yang diperbarui dalam transaksi yang sama.
- **Idempotency key** pada submit pembayaran untuk mencegah nota ganda saat tombol terklik dua kali.
- **Zona waktu** Asia/Jakarta, mata uang IDR tanpa desimal, format tanggal `dd/mm/yyyy`.
- **Tanpa offline mode**; keranjang disimpan sementara di `localStorage` agar tidak hilang saat refresh.

### 5.4 Keamanan & data

- Kata sandi Argon2id; sesi 8 jam, idle timeout 30 menit.
- RBAC diperiksa di server untuk setiap aksi, bukan hanya menyembunyikan tombol.
- Rate limit login 5 percobaan / 15 menit per akun + IP.
- Audit log tidak dapat diubah pengguna: login, perubahan harga, pembatalan, opname, diskon manual, perubahan pengguna.
- Backup otomatis harian (Neon PITR 7 hari) + ekspor mingguan ke storage pemilik.
- Tidak menyimpan data pembeli lebih dari yang diperlukan: nama, instansi, telepon, alamat.
- HTTPS wajib, cookie `HttpOnly`, `Secure`, `SameSite=Lax`.

### 5.5 Cetak & perangkat

| Dokumen | Ukuran | Catatan |
|---|---|---|
| Faktur Penjualan | A4 portrait, margin 15 mm | Sesuai format lama; logo hitam/putih di header |
| Faktur ringkas | A5 portrait (setengah A4) | Untuk pembeli eceran/lembaga kecil |
| Struk | 58 mm & 80 mm | 32/48 karakter; nama barang dipotong 2 baris |
| Laporan | A4 landscape | Header/footer dengan periode & pencetak |
| Laporan keuangan triwulan | A4 portrait | Ringkasan omzet − HPP − pengeluaran = laba bersih + tabel pembagian 6 pemilik |

Perangkat minimum:

- **Kasir/Admin**: laptop/PC Windows 10+, Chrome/Edge terbaru, resolusi 1366×768, printer A4, printer thermal USB (Epson TM-T82 atau setara), scanner barcode USB HID.
- **Pengurus**: ponsel Android 10+ / iOS 15+, lebar layar 360–430 px, Chrome/Safari terbaru. Dashboard, laporan, kartu stok, detail nota, dan rekap fee harus selesai tanpa pinch-zoom atau gulir horizontal.
- **Pemilik Saham**: ponsel, sama dengan Pengurus. Halaman "Keuntungan Saya" dan tabel pemilik harus terbaca penuh di 390 px (tabel berubah menjadi kartu per pemilik).
- **Tablet** (opsional untuk opname): 768–1024 px, Chrome.

---

## 6. Model data konseptual

| Entitas | Atribut kunci | Catatan |
|---|---|---|
| `branches` | id, code, name, address, phone, invoice_prefix | Satu baris untuk pilot; siap multi-cabang |
| `users` | id, branch_id, name, email, password_hash, role, active | Role: kasir, admin, pengurus, **shareholder**, vendor |
| `products` | id, sku, barcode, name, category_id, unit, type, min_stock, active | `type`: barang / jasa / non-stok |
| `product_prices` | product_id, tier, price, effective_from, effective_to | Tier: het, cabang, rpq, lembaga |
| `discount_rules` | product_id, min_qty, value_type, value, active | `>` ambang; persen atau nominal |
| `dana_pembinaan_rules` | product_id, value_type, value, basis | Persen dari net baris atau nominal/unit |
| `customers` | id, type, name, institution, phone, address, kecamatan, rpq_id | Type: umum / lembaga / rpq |
| `rpqs` | id, name, kecamatan, contact, fee_rate, active | Fee default 5% |
| `invoices` | id, number, branch_id, customer_id, customer_type, tier, date, subtotal, dana_total, discount_total, total, status, cashier_id, void_reason | Status: issued / void |
| `invoice_items` | invoice_id, product_id, sku, name, qty, unit, list_price, discount_type, discount_value, unit_net, cost_unit, dana_rate, dana_amount | Snapshot lengkap |
| `payments` | invoice_id, method, bank_account_id, amount, reference, paid_at | Tunai/transfer |
| `bank_accounts` | id, bank, account_number, account_name, active | BRI, BSI, Mandiri |
| `stock_movements` | id, product_id, branch_id, type, qty_in, qty_out, balance_after, ref_type, ref_id, note, created_by, created_at | Sumber kartu stok |
| `stock_opnames` | id, branch_id, date, status, note, created_by | Sesi opname |
| `stock_opname_items` | opname_id, product_id, system_qty, physical_qty, diff | Hasil penyesuaian |
| `returns` | id, invoice_id, date, reason, refund_method, total | Retur jual |
| `return_items` | return_id, product_id, qty, condition, unit_price | `condition`: layak jual / rusak |
| `rpq_fees` | id, invoice_id, rpq_id, rate, base_amount, amount, status, settled_at | Kewajiban fee |
| `shareholders` | id, branch_id, name, shares, price_per_share, user_id, active | Porsi = `shares ÷ 32`; `user_id` opsional (akun login pemilik) |
| `cash_flows` | id, branch_id, direction, source, category, date, amount, method, bank_account_id, description, attachment_key, period_id, status, void_reason, created_by, created_at | `direction`: in/out; `source`: penjualan/manual/lainnya; `status`: draft/posted/void |
| `profit_periods` | id, branch_id, period_code, start_date, end_date, revenue, cogs, expenses, net_profit, status, closed_by, closed_at | `period_code` triwulan `2026-Q4`; `status`: open/closed/final/**loss** (rugi) |
| `profit_distributions` | id, period_id, shareholder_id, shares_at_period, amount, rounding_adj, status, paid_at, method, note | Satu baris per pemilik per periode |
| `audit_logs` | id, user_id, action, entity, entity_id, before, after, created_at | Immutable |
| `settings` | key, value | Profil, prefix, kebijakan diskon |

### 6.1 Alur status dokumen

```text
Keranjang (lokal)
   │ submit + idempotency key
   ▼
Faktur terbit (issued) ──► cetak / kirim WhatsApp
   │                          │
   │ retur sebagian/seluruh   │ pembatalan (Admin, hari yang sama)
   ▼                          ▼
Nota retur (stok masuk)    Faktur batal (stok kembali, nomor tidak dipakai ulang)
```

### 6.2 Alur tutup periode & pembagian saham

```text
Pengeluaran (draft) ──posting──► Buku Kas ──► Pengeluaran periodik
                                                    │
 Omzet neto (issued − retur) ─− HPP ─− Pengeluaran = Laba bersih
                                                    │
 Admin/Pengurus: [ Tutup periode triwulan ] ────────┘
   → hitung hak per pemilik (lembar ÷ 32, pembulatan rupiah terkendali)
   → status distribusi "dihitung"
   → pemilik melihat di "Keuntungan Saya" (tabel terbuka)
   → Admin menandai "dibayar" per pemilik (tanggal, metode, bukti)
   → audit: period.closed, distribution.paid
```

---

## 7. Rencana kerja

### 7.1 Pilihan jadwal

| Skenario | Tim | Lingkup | Go-live | Catatan |
|---|---|---|---|---|
| **A. Demo 7 hari** | 1 developer | Login, katalog, kasir, faktur A4, tanpa stok & laporan | 14 Des 2026 | Untuk persetujuan alur & desain, **bukan** operasional |
| **B. MVP 2 minggu (disarankan)** | 2 developer + QA paruh waktu | Seluruh P0 | **24 Des 2026** | Perlu keputusan cepat atas §3.4 |
| **C. MVP 4 minggu** | 1 developer | Seluruh P0 | 8 Jan 2027 | Risiko rendah, lebih lambat |

### 7.2 Jadwal skenario B

| Tanggal | Fase | Keluaran | Penanggung jawab |
|---|---|---|---|
| 7–8 Des | Sprint 0 | Konfirmasi A-01…A-11, data cleansing 67 SKU, repo, database, domain | Developer + Admin |
| 9 Des | Sprint 0 | Skema DB, desain komponen inti, persetujuan wireframe | Developer |
| 10–15 Des | Sprint 1 | Auth, master produk & harga 4 tier, diskon, pelanggan, stok masuk, POS inti | Developer 1 (BE) + Developer 2 (FE) |
| 16–21 Des | Sprint 2 | Pembayaran, faktur & 3 format cetak, WhatsApp, opname, retur, fee RPQ, 6 laporan, audit | Developer 1 + 2 |
| 22 Des | UAT-1 | Uji 10 skenario nyata dengan data contoh; daftar cacat | Admin + Pengurus |
| 23 Des | Perbaikan | Perbaikan prioritas, uji cetak di printer cabang, impor final | Developer + Admin |
| 24 Des | Go-live | Pelatihan 90 menit, transaksi pertama, pendampingan di tempat | Developer + Admin |
| 28–31 Des | Hypercare | Pendampingan harian, rekonsiliasi stok awal, perbaikan cepat | Developer |
| 2–8 Jan | Stabilisasi | Evaluasi KPI, backlog P1 | Semua |

> Jika hanya tersedia 1 developer, gunakan skenario C dan komunikasikan sejak awal. Jangan menjanjikan 24 Desember dengan satu orang.

### 7.3 Estimasi usaha (MVP)

| Pekerjaan | Hari-orang |
|---|---|
| Discovery, aturan harga, data cleansing | 1,5 |
| Setup repo, DB, auth, desain sistem | 2,0 |
| Master produk, harga, diskon, impor | 2,5 |
| Pelanggan & wilayah | 1,0 |
| POS, pembayaran, nomor faktur | 3,0 |
| Faktur A4/A5/thermal, WhatsApp | 2,0 |
| Stok: masuk, kartu, opname, retur | 2,5 |
| Fee RPQ & laporan | 2,5 |
| Pengeluaran & Buku Kas | 2,0 |
| Keuntungan: master saham, tutup periode, pembagian & pembayaran | 2,0 |
| Pengaturan, audit, keamanan | 1,0 |
| QA, UAT, perbaikan | 2,5 |
| Deploy, migrasi, pelatihan | 1,5 |
| **Total** | **27,5 hari-orang** |

Dengan 2 developer paralel dan QA paruh waktu, 27,5 hari-orang dapat diselesaikan dalam ±14 hari kerja—sesuai skenario B yang disesuaikan (go-live 24 Desember 2026 tetap mungkin jika pengeluaran & pembagian saham dirilis **setelah** go-live operasional, mis. minggu pertama Januari). Dengan 1 developer, 5–6 minggu.

### 7.4 Milestone & gate

| Milestone | Kriteria lulus |
|---|---|
| M0 Kickoff | A-01…A-11 terjawab; data 67 SKU bersih; akses domain/hosting disepakati |
| M1 Master data | 67 SKU + 4 tier + aturan diskon/dana tampil benar; impor ulang tidak menggandakan data |
| M2 Transaksi | Skenario eceran, RPQ, dan Lembaga menghasilkan total yang sama dengan perhitungan manual |
| M3 Cetak & stok | Faktur A4/A5 dan struk thermal lolos uji printer; stok berkurang dan kartu stok seimbang |
| M4 UAT | 16 skenario UAT lulus; tidak ada cacat kritis/tinggi terbuka |
| M5 Go-live | Backup awal, saldo stok awal, 1 transaksi nyata, pengguna dapat login sendiri |
| M6 Keuangan & saham | Pengeluaran posted mengurangi laba bersih; tutup periode triwulan menghasilkan Σ hak = laba bersih eksak; pemilik melihat haknya di ponsel |
| M7 Stabil | KPI §2.1 tercapai 30 hari pertama, termasuk pemilik & pengurus membuka dashboard dari ponsel ≥ 3×/minggu |

---

## 8. Migrasi data & cut-over

### 8.1 Sumber data awal

| Data | Jumlah | Sumber | Tindakan |
|---|---|---|---|
| Produk | 67 baris | Sheet `CABANG` | Normalisasi nama, SKU, satuan, tipe |
| Harga 4 tier | 37 HET, 31 modal, 29 Lembaga (tidak lengkap) | Sheet `CABANG` & `RPQ` | Lengkapi yang kosong; validasi dengan Admin |
| Diskon qty | 32 aturan | Kolom `TAMBAHAN DISC` | Ubah ke tabel rule; samakan format |
| Dana Pembinaan | 35 aturan | Kolom `Dana Pembinaan` | Konversi 3%, 5%, Rp500, Rp1.000 |
| Pelanggan | Belum ada | Wawancara Admin | Kumpulkan 20 RPQ + Lembaga aktif (min. 20) |
| Stok awal | Belum ada | Hitung fisik | Opname awal H-1 go-live |
| Rekening | 3 bank + tunai | Rekap keuangan | Masukkan BRI, BSI, Mandiri |
| Pemilik saham | 6 pemilik, 32 lembar, Rp32.000.000 | `pembagian saham.jpeg` | Masukkan sebagai master `shareholders`; Nurokhim 10, Bagus 10, lainnya 3 |

### 8.2 Aturan impor

1. Impor selalu **dry-run** lebih dulu: tampilkan pratinjau, jumlah baris valid, dan galat per baris.
2. Kunci unik: `sku`. Impor ulang memperbarui, tidak menggandakan.
3. Baris tanpa harga tier wajib ditandai; produk tetap dibuat, tetapi tidak dapat dijual pada tier tersebut.
4. Harga memiliki tanggal berlaku; impor baru tidak mengubah nota lama.
5. Stok awal diimpor sebagai `ADJ_OPENING` dengan tanggal cut-over, bukan penjualan.
6. Cut-over: hentikan input Excel pukul 12.00, opname 13.00–15.00, mulai transaksi POS 16.00.

### 8.3 Rencana mundur (rollback)

Jika aplikasi gagal pada hari go-live: tetap gunakan faktur manual, catat nomor nota yang tertunda, dan sinkronkan keesokan hari. Database di-restore ke titik sebelum cut-over hanya jika terjadi kerusakan data—bukan karena kesalahan input.

---

## 9. Pelatihan & pendampingan

| Sesi | Peserta | Durasi | Materi |
|---|---|---|---|
| Sesi 1 — Kasir | Kasir, Admin | 90 menit | Login, cari/scan, pilih pelanggan, diskon, bayar, cetak, tahan transaksi, retur |
| Sesi 2 — Admin | Admin | 90 menit | Produk & harga (tambah barang baru, naikkan harga bertanggal), impor, stok masuk/opname, pengguna, pembatalan, laporan |
| Sesi 2b — Keuangan | Admin, Pengurus | 60 menit | Catat pengeluaran & bukti, buku kas, tutup buku triwulan, tutup periode, tandai pembagian dibayar |
| Sesi 3 — Pengurus | Pengurus/Direktur | 45 menit | Dashboard, laba kotor & laba bersih, fee RPQ, Dana Pembinaan, ekspor |
| Sesi 3b — Pemilik Saham | 6 pemilik saham (**akun login ponsel masing-masing**) | 30 menit | Login ponsel, baca tabel pemilik, "Keuntungan Saya", status pembayaran triwulan |
| Pendampingan | Kasir & Admin | 4 hari kerja | Hadir saat jam operasional, rekonsiliasi harian |

Bahan yang diserahkan: panduan 1 halaman per peran, video 5 menit alur kasir, daftar kesalahan umum, kontak dukungan.

---

## 10. Risiko & mitigasi

| Risiko | Peluang | Dampak | Mitigasi |
|---|---|---|---|
| Data harga tidak lengkap (3 SKU + *merged cells*) | Sedang | Sedang | Parser impor mendukung *merged cells*; 3 SKU (Panduan 7 Lagu, Al-Qur'an Hafalan, Songkok Tilawati) dilengkapi Admin sebelum go-live |
| Target 1 minggu tidak realistis | Tinggi | Tinggi | Skenario A/B/C; demo 7 hari dipisahkan dari go-live |
| Fee RPQ & Dana Pembinaan ditafsirkan berbeda | Tinggi | Tinggi | Konfirmasi A-04/A-05; tampilkan rincian per baris di layar & faktur |
| Printer thermal tidak kompatibel | Sedang | Sedang | Uji 58/80 mm pada printer cabang sebelum go-live; sediakan fallback PDF |
| Hanya satu Admin menguasai data | Sedang | Tinggi | Dokumentasi, pelatihan Admin kedua, akses Pengurus |
| Koneksi internet terganggu | Rendah | Sedang | Autosave keranjang, prosedur nota manual, tethering |
| Scope melebar (piutang, portal RPQ) | Tinggi | Sedang | Backlog P1 tertulis; perubahan lingkup = perubahan jadwal |
| Nota ganda karena klik berulang | Sedang | Sedang | Idempotency key, tombol nonaktif saat proses, audit |
| Kehilangan data | Rendah | Sangat tinggi | Backup harian + ekspor mingguan; uji restore sebelum go-live |
| Harga berubah di tengah periode | Sedang | Sedang | Riwayat harga; snapshot per nota; pengumuman tanggal berlaku |
| Admin tidak bisa ubah harga/barang mandiri | Rendah | Tinggi | **Semua CRUD produk & harga ada di W-08/W-07 (Admin)**: tambah barang baru, naikkan harga bertanggal, nonaktifkan. Tidak perlu developer. Impor Excel untuk pembaruan massal |
| Ketergantungan pada adapter OpenNext | Sedang | Sedang | Uji deploy preview di Sprint 0; kunci versi; siapkan fallback build Node jika blocker |
| Koneksi DB dari Workers terputus/timeout | Sedang | Tinggi | Hyperdrive + retry + timeout; uji beban 10 pengguna; monitoring query lambat |
| Pengurus tidak nyaman di ponsel | Sedang | Sedang | UAT khusus 390 px; target sentuh 44 px; laporan berbentuk kartu, bukan tabel lebar |
| Pengeluaran tidak lengkap dicatat | Sedang | Tinggi | Wajib lampiran bukti untuk kategori besar; buku kas dicocokkan tiap tutup bulan; void beralasan |
| Sengketa angka pembagian saham | Rendah | Tinggi | Rumus tertulis (BR-21…BR-27); halaman periode menampilkan omzet, HPP, pengeluaran, laba bersih, porsi; Σ hak eksak |
| Bagus merangkap pemilik & Admin | Rendah | Sedang | Akun ganda terpisah; audit membedakan aksi Admin vs hak Pemilik |
| Laba bersih negatif (rugi) | Sedang | Sedang | Status `rugi`, hak Rp0, tidak ada carry-forward; banner ke pemilik bahwa modal saham tidak terpengaruh. Carry-forward (jika diperlukan) masuk backlog P1 |

---

## 11. Definition of Done & QA

### 11.1 Definition of Done (per fitur)

- [ ] Requirement di `prd.md` terpenuhi dan acceptance criteria lulus.
- [ ] Validasi server, bukan hanya klien.
- [ ] Ada keadaan kosong, memuat, galat, dan sukses.
- [ ] Aksi sensitif tercatat di audit log.
- [ ] Angka uang memakai pembulatan dan format Indonesia.
- [ ] Diuji di Chrome & Edge, 1366×768 dan 1440×900; serta Chrome Android/Safari iOS di 390×844.
- [ ] Tidak ada gulir horizontal pada layar Pengurus di ponsel.
- [ ] Deploy preview Cloudflare berhasil dan rollback diuji.
- [ ] Tidak ada akses lintas peran yang bocor.
- [ ] Teks antarmuka berbahasa Indonesia, tanpa istilah teknis internal.

### 11.2 Enam belas skenario UAT wajib

1. Eceran: 3 buku, bayar tunai, cetak struk & faktur.
2. Lembaga tanpa RPQ: tier Lembaga, Dana Pembinaan muncul terpisah.
3. Lembaga dengan RPQ: fee 5% tercatat, total faktur tidak berubah.
4. RPQ membeli langsung: tier RPQ, tanpa fee.
5. Diskon qty pas di ambang (mis. 120 vs 121 eks) menghasilkan perilaku sesuai aturan `>`.
6. Transfer BSI: rekening wajib, rekap BSI bertambah.
7. Stok tidak cukup: transaksi diblokir dengan pesan jelas.
8. Pembatalan nota: stok kembali, nomor tidak dipakai ulang, audit tercatat.
9. Opname: selisih −3 eks menjadi penyesuaian, kartu stok menampilkan alasan.
10. Laporan: laba kotor, Dana Pembinaan, dan rekap rekening cocok dengan nota contoh.
11. Pengurus dari ponsel 390 px: dashboard, filter laporan, detail nota, dan rekap fee terbaca tanpa gulir horizontal; semua target sentuh ≥ 44 px.
12. Pengeluaran: posting gaji Rp3.500.000 mengurangi laba bersih periode tepat Rp3.500.000; void mengembalikannya dan tercatat di audit.
13. Tutup periode triwulan: laba bersih Rp10.000.000 dibagi 6 pemilik (10/10/3/3/3/3 lembar) menghasilkan tepat Rp3.125.000 (×2) + Rp937.500 (×3) + Rp937.499 (×1) = Rp10.000.000 tanpa selisih.
14. Pemilik saham login dari ponsel: melihat tabel 6 pemilik (terbuka), hak triwulannya, dan status "sudah dibayar"; tidak dapat membuka Kasir/Pengeluaran (403).
15. Periode rugi (laba bersih −Rp2.000.000): status `RUGI`, hak semua Rp0, modal saham Rp32.000.000 tidak berubah; periode berikutnya dihitung bersih tanpa memajukan rugi.
16. Pembelian dari Pusat Rp2.100.000: bagian terjual masuk HPP, pembayaran kas tercatat di Buku Kas; laba periode hanya memuat HPP barang terjual (tidak dobel).

### 11.3 Checklist hari go-live

- [ ] Domain & HTTPS aktif; login 3 peran diuji.
- [ ] 67 SKU + harga final; 20 RPQ + 20 Lembaga terdaftar.
- [ ] Rekening BRI/BSI/Mandiri benar.
- [ ] Stok awal dihitung & diimpor; kartu stok awal tercetak.
- [ ] Printer A4 & thermal teruji dari browser cabang.
- [ ] Backup sebelum transaksi pertama.
- [ ] Nomor faktur mulai dari urutan yang disepakati (`TBN`).
- [ ] Akun Pengurus diuji di ponsel; dashboard & laporan terbaca.
- [ ] Kontak dukungan tertempel di meja kasir.

---

## 12. Dukungan pasca-rilis

| Periode | Aktivitas | Target respons |
|---|---|---|
| Hari 1–4 | Pendampingan di tempat, rekonsiliasi harian | Langsung |
| Minggu 1–2 | Perbaikan cacat, penyesuaian label/format cetak | < 1 hari kerja |
| Minggu 3–8 | Backlog P1, evaluasi KPI | < 2 hari kerja |
| Setelahnya | Pemeliharaan, backup review, pembaruan harga | Sesuai kesepakatan |

---

## 13. Struktur repositori usulan

```text
tilawati-pos/
├─ app/
│  ├─ (auth)/login/
│  ├─ (app)/dashboard/
│  ├─ (app)/kasir/
│  ├─ (app)/produk/[id]/
│  ├─ (app)/stok/{masuk,opname,kartu}/
│  ├─ (app)/pelanggan/
│  ├─ (app)/laporan/[slug]/
│  ├─ (app)/pengaturan/
│  └─ cetak/{faktur,struk}/[id]/
├─ components/{ui,pos,stock,reports}/
├─ lib/{pricing,stock,invoice,format,rbac}/
├─ db/{schema.ts,migrations,seed}/
├─ scripts/import-harga.ts
├─ docs/            # plan, prd, wireframes, design system
├─ public/brand/    # logo, favicon, pola
└─ tests/{unit,e2e}/
```

Konvensi: TypeScript strict, nama tabel `snake_case`, komponen `PascalCase`, fungsi uang selalu `integer` rupiah, tidak ada `float` untuk nilai moneter.

---

## 14. Hal yang perlu diputuskan sekarang

1. **Basis Dana Pembinaan**: persen dari harga setelah diskon atau sebelum diskon? Disetor ke Pusat atau menjadi pendapatan Cabang?
2. **Basis fee RPQ 5%**: subtotal Lembaga sebelum/sesudah diskon? Dibayar bulanan atau per nota?
3. **Piutang/tempo**: kuesioner menyebut tunai/transfer, tetapi rekap memiliki kolom "Sisa Piutang". Apakah perlu di MVP?
4. **Cabang berikutnya**: pilot adalah Cabang Tuban; apakah akan ada cabang lain dalam 6 bulan (mempengaruhi filter & hak akses)?
5. **Harga modal**: apakah kolom `CABANG` adalah harga beli Cabang dari Pusat?
6. **Format faktur lama**: mohon kirim contoh faktur asli (PDF/foto) dan ukuran "setengah A4".
7. **3 SKU belum lengkap** (`Panduan 7 Lagu` & `Al-Qur'an Hafalan` tanpa harga Lembaga; `Songkok Tilawati` baru punya harga Cabang): berapa harga jualnya? *(Catatan: seri seperti Tilawati 2–6 memakai merged cells sehingga otomatis mengikuti harga serinya.)*
8. **Domain**: memakai subdomain `pos.tilawati.org` atau domain baru? DNS & TLS akan di Cloudflare.
9. **Kode cabang** untuk nomor faktur: usulan `TBN` — konfirmasi.
10. **Pengurus** boleh melihat seluruh cabang atau hanya Cabang Tuban?

Jawaban atas 10 pertanyaan ini menentukan apakah Sprint 1 dapat dimulai 10 Desember tanpa asumsi.

---

## 15. Lampiran — pemetaan kuesioner ke dokumen

| No. | Jawaban | Keputusan | Dokumen |
|---|---|---|---|
| 1 | Buku, seragam, administrasi penataran | Produk bertipe barang/jasa/non-stok | PRD FR-03, FR-15 |
| 2 | 10–20 nota/bulan | Optimasi akurasi, bukan throughput | Plan §1, PRD NFR |
| 3 | Kasir, Admin, Pengurus | 4 peran termasuk vendor | PRD §4 |
| 4 | Produk belum lengkap | CRUD produk dengan panduan | PRD FR-03 |
| 5 | Bisa jual alat lain (meja mengaji) | Kategori & satuan fleksibel | PRD FR-03 |
| 6 | Kartu stok wajib 5 kolom | Ledger stok + tampilan kartu | PRD FR-09, Wireframe W-09 |
| 7 | Stok minimum, masuk Pusat, opname, retur | Modul stok lengkap | PRD FR-09 |
| 8 | Barcode sudah ada | Scan HID + validasi unik | PRD FR-03, FR-05 |
| 9 | Diskon qty diinput kasir | Saran otomatis + konfirmasi | PRD BR-03, BR-04 |
| 10 | Dana Pembinaan terpisah di faktur | Baris positif terpisah | PRD BR-05 |
| 11 | Rekening wajib saat transfer | Bank account wajib | PRD FR-07 |
| 12 | Tunai/transfer | Tanpa piutang di MVP | PRD §7 (P1) |
| 13 | Ongkir dibayar terpisah | Tidak masuk faktur | PRD BR-06 |
| 14 | RPQ ambil tunai | Transaksi RPQ biasa | PRD FR-10 |
| 15 | Fee 5% untuk RPQ | Fee ledger 5% | PRD BR-12 |
| 16 | Lembaga langsung tetap dilayani | Tier Lembaga + fee RPQ | PRD FR-10 |
| 17 | RPQ tanpa akun | Bukan pengguna | Plan §3.3 |
| 18 | Faktur A4/setengah A4 + thermal | 3 format cetak | PRD FR-08 |
| 19 | WhatsApp sekali klik | `wa.me` + PDF | PRD FR-08 |
| 20 | Laba kotor, fee, dana, terlaris | 6 laporan inti | PRD FR-11 |
| 21 | Kasir/Admin laptop; Pengurus ponsel | Desktop-first untuk kasir; mobile-first Pengurus | Wireframes §Responsif, Design System §6 |
| 22 | Internet stabil | Tanpa offline mode | Plan §5.3 |
| 23 | Belum ada hosting/domain | Termasuk setup | Plan §7 |
| 24 | Belum ada data awal | Migrasi & opname awal | Plan §8 |
| 25 | Target minggu ini | Skenario A/B/C | Plan §7.1 |
| 26 | Pendampingan & demo | Hypercare 4 hari + 3 sesi | Plan §9 |

---

**Tambahan di luar kuesioner (7 Desember 2026):** (a) identitas cabang pilot adalah **Tilawati Tuban**, Jl. Samosir DD7 Perum Mondokan Santoso, telepon 0813-3072-1658, sesuai `cabang tuban.png`; (b) hosting **Cloudflare Pages**; (c) **Pengurus mobile-first**. Ketiganya sudah dimasukkan ke seluruh dokumen versi 1.1.

**Tambahan (9 Desember 2026 — v1.2):** (a) peran **Pemilik Saham** (`shareholder`) dengan akses baca-saja; (b) data 6 pemilik/32 lembar/Rp32.000.000 dari `pembagian saham.jpeg`; (c) modul **Pengeluaran & Buku Kas**; (d) **pembagian laba bersih per triwulan tanpa cadangan**, tabel terbuka, pembulatan terkendali; (e) Bagus AR berperan ganda dengan akun terpisah. Rincian keputusan ada di `rencana-pemilik-saham-dan-kas.md` §8.

---

*Dokumen ini hidup. Perubahan lingkup, jadwal, atau aturan harga harus memperbarui `plan.md` dan `prd.md` pada versi berikutnya.*
