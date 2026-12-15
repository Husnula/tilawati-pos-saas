# Ide: Tilawati Store sebagai SaaS Langganan

**Dari aplikasi 1 cabang → produk berlangganan untuk banyak cabang**

| | |
|---|---|
| Versi | 0.1 — bahan diskusi (belum diputuskan) |
| Tanggal | 15 Desember 2026 |
| Konteks | Client Cabang Tuban belum deal harga → produk dialihkan ke model SaaS bulanan untuk cabang lain |
| Bahan | `prd.md`, `plan.md`, `prototype/` (commit `279bbb5`), `pembagian saham.jpeg` |
| Sifat | Brainstorm. Angka & nama paket masih usulan, bukan keputusan |

> **Ringkasan 30 detik.** Aplikasi yang sudah ada dipakai sebagai mesin produk, bukan dijual putus. Yang berubah bukan fiturnya, melainkan **cara menjual, cara memisahkan data, dan cara mengunci fitur**. Tiga pekerjaan inti: (1) buang semua yang khas Tuban (pembagian saham, peran Pemilik Saham, nama cabang) dan jadikan *modul khusus* yang bisa dinyalakan per tenant; (2) jadikan "identitas cabang" sebagai master data yang menggerakkan struk, faktur, dan kop nota; (3) bangun lapisan langganan — paket, penagihan, grace period, dan gerbang fitur. Harga 49rb/99rb bisa jalan, tetapi hanya kalau **biaya dukungan per cabang mendekati nol**. Itu keputusan desain, bukan keputusan harga.

---

## 1. Posisi produk & nama

### 1.1 Yang harus hilang dari brand

| Sekarang | Masalah | Usulan |
|---|---|---|
| "Cabang Tilawati Tuban" di judul, PDF proposal, README, login | Terikat satu lokasi, calon tenant lain merasa aplikasi "punya orang lain" | Nama produk netral: **Tilawati Store** (sudah dipakai di prototype) |
| Subjudul login menyebut Tuban | Sama | Diganti nama tenant aktif: "Masuk ke *Toko Kitab Al-Hikmah*" |
| Logo Tilawati di kop nota | Setiap cabang punya logo sendiri | Logo diambil dari master identitas cabang; logo Tilawati hanya jadi *default* |
| Footer struk "Cabang Tuban" | Sama | Footer bebas per tenant + baris "Powered by Tilawati Store" |

**Catatan penting:** kalau nanti tenant bukan hanya cabang Tilawati (mis. toko kitab mandiri, koperasi pesantren), nama "Tilawati Store" justru jadi pembatas pasar. Dua opsi:

- **Opsi A — tetap "Tilawati Store"**: pasar sempit tapi jelas, mudah dijual lewat jaringan Tilawati, dan bisa menumpang kredibilitas Pusat.
- **Opsi B — brand payung netral** (mis. "KiosQ", "WarungKitab", "NusaPOS") dengan "Tilawati Edition" sebagai paket/katalog bawaan. Pasar lebih luas, tetapi kehilangan efek endorsemen.

Rekomendasi awal: **Opsi A untuk 12 bulan pertama**, karena jalur distribusi lewat komunitas Tilawati jauh lebih murah daripada iklan. Ganti nama hanya kalau sudah ada ≥50 tenant di luar jaringan.

### 1.2 Siapa yang menjual: Anda atau Pusat?

Ini pertanyaan strategis yang lebih besar dari harga.

| Model | Kelebihan | Konsekuensi |
|---|---|---|
| **Direct** — Anda jual ke tiap cabang | Margin penuh, kontrol harga, cepat | Setiap cabang harus diyakinkan satu per satu; Anda menanggung support |
| **Kanal Pusat** — Pusat merekomendasikan/membundel ke iuran cabang | Distribusi meledak, 1 percakapan = 20 cabang | Bagi hasil, harga ditekan, fitur "permintaan Pusat" masuk antrean |
| **Hybrid** — Pusat sebagai reseller, Anda pegang produk | Distribusi + margin wajar | Perlu perjanjian, dashboard reseller, komisi |

Karena PRD ini sudah menyebut struktur Cabang–RPQ–Lembaga di bawah Nurul Falah, kanal Pusat realistis. Minimal siapkan **kode referral per pengurus** sejak awal (kolom `referred_by` di tabel tenant) supaya tidak perlu migrasi nanti.

---

## 2. Paket & gerbang fitur

### 2.1 Usulan paket

| | **Gratis (trial 14 hari)** | **Basic — Rp49.000/bln** | **Lengkap — Rp99.000/bln** |
|---|---|---|---|
| Untuk siapa | Semua calon tenant | Toko kecil, 1–2 orang, transaksi harian | Cabang dengan pembukuan & laporan |
| Pengguna | 3 (masa uji) | 2 | 6 |
| Kasir & struk | ✔ | ✔ | ✔ |
| Produk, 4 tier harga, diskon | ✔ | ✔ | ✔ |
| Stok & opname | ✔ | ✔ | ✔ |
| Pelanggan & RPQ | ✔ | ✔ | ✔ |
| Impor Excel | ✔ (sekali) | ✖ | ✔ |
| Laporan penjualan | Ringkasan 7 hari | Ringkasan bulan berjalan + cetak | Semua laporan + ekspor CSV/PDF |
| Pengeluaran & Buku kas | ✔ (terbatas 20 entri) | ✖ / preview | ✔ penuh |
| Fee RPQ | ✖ | ✖ | ✔ |
| Jejak audit | ✖ | ✖ | ✔ (90 hari) |
| Rekening ganda | 1 | 2 | tak terbatas |
| Logo & kop sendiri di struk | ✔ | ✔ | ✔ |
| "Powered by" di struk | ada | ada | **hilang** |
| Modul khusus (mis. pembagian saham) | ✖ | ✖ | add-on |

Harga per **tenant per bulan**, bukan per pengguna. Pengguna tambahan dijual terpisah supaya Basic tidak jadi "paket murah yang dipakai 10 orang".

### 2.2 Strategi gerbang: jangan sembunyikan, tapi jangan beri

Anda menyebut dua kemungkinan: "tertutup" atau "bisa diakses tapi terbatas". Usulan: **kombinasi tiga lapis**, dipilih per fitur.

| Lapis | Perilaku | Cocok untuk | Contoh |
|---|---|---|---|
| **Terkunci (locked)** | Menu tampil dengan ikon gembok, isi layar = pratinjau data contoh + tombol "Aktifkan di Paket Lengkap" | Fitur mahal yang sulit dicicipi | Fee RPQ, Jejak audit, Impor Excel |
| **Terbatas (limited)** | Bisa dibuka penuh, tetapi ada plafon atau periode | Fitur yang perlu "kecanduan" dulu | Laporan bulan berjalan saja; Buku kas maks 20 entri; 1 rekening |
| **Baca-saja (read-only)** | Data milik sendiri dilihat, tombol simpan mati + banner | Fitur yang datanya sudah terlanjur ada | Setelah trial habis, semua modul |

**Prinsip:** kunci yang menampilkan **angka tenant sendiri** ("Bulan ini laba kotormu Rp4,3 jt — rinciannya di Paket Lengkap") jauh lebih kuat daripada layar 404. Ini juga menjawab kekhawatiran "kok fiturnya hilang".

Yang **jangan** dibatasi: kasir, cetak struk, stok. Kalau kasir berhenti karena langganan, toko berhenti jualan, dan itu churn instan + reputasi hancur. Gerbang hanya di lapisan *wawasan* (laporan, keuangan), bukan lapisan *operasi*.

### 2.3 Add-on (jalur naik dari 99rb)

| Add-on | Harga usulan | Catatan |
|---|---|---|
| Pengguna tambahan | Rp15.000/user/bln | Di atas kuota paket |
| Cabang/outlet tambahan | Rp35.000/outlet/bln | Satu login, banyak lokasi, stok terpisah |
| Modul Pembagian Saham (khusus) | Rp99.000–149.000/bln | Inilah modul Tuban; lihat §3 |
| Domain sendiri (bukan subdomain) | Rp50.000/bln | Biaya operasional DNS/SSL |
| Setup & migrasi data | Rp150.000 sekali | Jasa, bukan langganan |

---

## 3. Yang dicabut & dipindah

### 3.1 Pembagian saham & peran Pemilik Saham

Sekarang menempel di 4 tempat: `ROLE_NAV.pemilik` (`keuntungan-saya`, `tabel-pemilik`), `views-keuangan.js` (`keuntungan`), `views-laporan.js` (R-11), `views-pengaturan.js` (opsi peran).

Jangan dihapus — **jadikan feature flag per tenant**: `modules.equity_sharing = true`. Alasannya:

1. Tuban tetap butuh. Kalau deal harga akhirnya terjadi, fitur ini bagian dari nilai jual ke mereka.
2. Bisa dijual sebagai add-on termahal (angka "pembagian laba otomatis" sangat menjual ke pemilik usaha berbadan usaha).
3. Menghapus kode = membuang kerja yang sudah diuji hitungannya.

Kalau flag mati: menu `keuntungan`, `keuntungan-saya`, `tabel-pemilik`, dan laporan R-11 tidak dirender, opsi peran "Pemilik Saham" hilang dari form Pengguna, dan istilah "lembar saham" tidak muncul di teks mana pun.

**Penting:** paket 49rb/99rb menyebut "Keuntungan" — pastikan yang dimaksud di paket Lengkap adalah **laba kotor / laba usaha**, bukan pembagian saham. Dua hal berbeda; mencampurnya membuat paket 99rb terasa "sayang kalau tidak ada saham".

### 3.2 Peran Vendor

`vendor` sekarang peran tenant dengan akses dashboard, produk, pengaturan, audit. Itu **bocor**: tenant bisa melihat layar yang bukan untuknya, dan Anda tidak bisa punya akses dukungan tanpa terlihat sebagai karyawan toko.

Usulan: pindahkan dari "peran tenant" ke **Platform Admin** (peran internal Anda), dengan dua kemampuan:

- **Impersonate** (masuk sebagai admin tenant, tercatat di audit tenant: "diakses oleh dukungan").
- **Cross-tenant dashboard** — daftar tenant, status langganan, pemakaian, log error.

Jadi peran tenant tinggal: **Owner/Pemilik Usaha**, **Admin Cabang**, **Kasir**, dan opsional **Pengawas (read-only)**.

### 3.3 Peran baru yang dibutuhkan SaaS

| Peran | Kenapa perlu |
|---|---|
| **Owner/Pemilik Usaha** | Satu-satunya yang boleh ubah paket, lihat tagihan, undang pengguna, ubah identitas cabang. Sekarang `admin` memegang semua itu — berbahaya kalau admin adalah karyawan. |
| **Pengawas (read-only)** | Untuk pengurus/yayasan yang cuma mau lihat laporan. Sekarang `pengurus` justru bisa edit pengaturan. |
| **Platform Admin** | Milik Anda. Bukan peran tenant. |

---

## 4. Master identitas cabang

Ini fondasi yang membuat aplikasi terasa "milik tenant", bukan milik Tuban. Prototype sudah punya `PROFILE` + `BANK_ACCOUNTS` (tab *Profil cabang* dan *Rekening*) — tinggal dijadikan tenant-scoped, dilengkapi unggah logo, dan dipakai di semua dokumen.

### 4.1 Field yang dibutuhkan

| Grup | Field | Dipakai di |
|---|---|---|
| Identitas | Nama usaha, nama singkat, tagline | Sidebar, judul login, kop nota, footer struk |
| | Logo (PNG/JPG ≤1MB, dipotong persegi) | Sidebar, kop faktur, header struk |
| | Alamat, telepon, WhatsApp, email, website | Kop faktur, struk, halaman publik |
| | NPWP (opsional) | Faktur pajak sederhana |
| Legal | Nama badan/yayasan, nomor izin (opsional) | Footer faktur |
| Keuangan | Daftar rekening: bank, nomor, atas nama, aktif/nonaktif, **logo bank** | Struk, faktur, halaman pembayaran, pilihan transfer di kasir |
| | Rekening default | Auto-pilih saat checkout |
| Dokumen | Prefix nomor nota (mis. `TSB/2026/`), nomor urut awal | Semua dokumen |
| | Footer struk (bebas, mis. "Barang yang sudah dibeli…") | Struk |
| | Ukuran kertas default (58mm / 80mm / A5) | Cetak |
| | Tampilkan logo di struk (on/off) | Struk thermal kecil sering tidak muat logo |
| Operasional | Zona waktu, mata uang, format tanggal | Semua tampilan |
| | Jam operasional (opsional) | Halaman publik / jam buka di struk |
| Branding | Warna aksen (opsional, dari 6 preset) | Tombol & header — cukup satu variabel CSS |
| | Sembunyikan "Powered by" (hanya paket Lengkap) | Footer |

### 4.2 Aturan yang perlu diputuskan

1. **Logo di struk 58mm** — banyak printer thermal murah hasilnya jelek. Default: mati, dengan pratinjau sebelum dicetak.
2. **Ganti logo saat ada transaksi berjalan** — kop nota lama harus tetap memakai data saat transaksi terjadi (simpan *snapshot* identitas di nota), supaya nota lama tidak berubah retroaktif. Ini penting untuk audit.
3. **Rekening nonaktif** — sudah benar di prototype: tidak dihapus, hanya tidak bisa dipilih. Nota lama tetap menampilkan rekening lamanya.
4. **Warna aksen** — kalau terlalu bebas, layar jadi tidak konsisten dan susah dirawat. Batasi ke preset yang sudah diuji kontrasnya.

### 4.3 Kalau nanti multi-outlet

Identitas perlu dua tingkat: **Tenant** (badan usaha: logo, rekening, NPWP) dan **Outlet** (nama toko, alamat, telepon, prefix nota). Struk memakai identitas outlet + rekening tenant. Bangun struktur ini sekarang (kolom `outlet_id` nullable) supaya tidak perlu migrasi besar saat add-on outlet dijual.

---

## 5. Multi-tenant: cara memisahkan data

| Pendekatan | Cara kerja | Untuk skala ini |
|---|---|---|
| **Database per tenant** | Satu DB Postgres per cabang | Isolasi terbaik, tetapi 100 cabang = 100 DB, migrasi & biaya merepotkan. Neon bisa, tapi operasional berat |
| **Schema per tenant** | Satu DB, satu schema per tenant | Kompromi; migrasi per schema tetap banyak |
| **Shared table + `tenant_id`** | Satu DB, semua tabel punya `tenant_id`, difilter di aplikasi + RLS | **Rekomendasi.** Neon + Drizzle sudah dipilih di `plan.md` |

Kunci keamanan untuk model shared:

1. **`tenant_id` wajib** di setiap tabel transaksional, dengan index gabungan `(tenant_id, created_at)`.
2. **Session membawa tenant**, bukan dari URL/query. Jangan pernah percaya `?tenant=` dari browser.
3. **RLS Postgres** sebagai jaring kedua: `USING (tenant_id = current_setting('app.tenant_id')::uuid)`. Aplikasi tetap filter, RLS menangkap bug.
4. **Subdomain per tenant** (`namatoko.tilawatistore.id`) — lebih mudah diingat, dan cookie terpisah per subdomain. Alternatif `/t/namatoko` lebih murah tapi terasa kurang "milik sendiri".
5. **Nomor unik per tenant**, bukan global: SKU, nomor nota, kode pelanggan. Jangan pakai sequence global (bocor jumlah transaksi antar tenant).

### 5.1 Sketsa tabel inti

```
tenants(id, slug, name, status, plan, trial_ends_at, modules jsonb, created_at)
tenant_settings(tenant_id, logo_url, address, phone, email, npwp, accent, receipt_footer, doc_prefix, paper_size)
tenant_banks(id, tenant_id, bank, number, holder, is_active, is_default, logo_url)
users(id, tenant_id, email, password_hash, role, is_active, invited_by)
outlets(id, tenant_id, name, address, phone, doc_prefix)
subscriptions(id, tenant_id, plan, period_start, period_end, status, amount, addons jsonb)
invoices(id, tenant_id, number, amount, due_at, paid_at, method, proof_url, status)
usage_counters(tenant_id, month, users, transactions, storage_mb)
platform_admins(id, email, role)   -- Anda
audit_log(id, tenant_id, user_id, action, detail, at)
```

`modules jsonb` di `tenants` adalah tempat flag `equity_sharing`, `multi_outlet`, `fee_rpq` — supaya paket bisa berubah tanpa migrasi.

---

## 6. Penagihan: yang realistis untuk pasar ini

Jangan mulai dengan payment gateway. Mulai dengan **transfer + konfirmasi manual**, karena:

- Banyak cabang/pesantren tidak punya kartu kredit.
- 49rb/bulan terlalu kecil untuk biaya transaksi + rekonsiliasi otomatis.
- Manual dulu = Anda bisa verifikasi siapa yang benar-benar bayar dan kenapa berhenti.

### 6.1 Alur minimum

```
Daftar (self-serve) → trial 14 hari (semua fitur) → email/WA H-7, H-3, H-1
   → transfer ke rekening Anda → unggah bukti / kirim WA
   → Anda tandai lunas → status active 30 hari → invoice PDF otomatis
```

### 6.2 Aturan status

| Status | Arti | Yang dialami tenant |
|---|---|---|
| `trial` | 14 hari | Semua fitur, banner "sisa 9 hari" |
| `active` | Lunas | Normal |
| `grace` | Lewat jatuh tempo 1–7 hari | Normal + banner kuning "segera perpanjang" |
| `read_only` | Lewat 7 hari | Kasir & struk **tetap jalan** 7 hari pertama; laporan & pengaturan mati |
| `suspended` | Lewat 30 hari | Login hanya ke halaman tagihan; data tetap disimpan |
| `archived` | Lewat 90 hari | Data diekspor ke file, akun dihapus sesuai kebijakan retensi |

**Aturan emas:** data tenant tidak pernah dihapus karena tidak bayar. Toko yang berhenti langganan lalu kembali 6 bulan kemudian adalah pelanggan termudah. Yang dihentikan adalah *akses fitur*, bukan *kepemilikan data*.

### 6.3 Nanti, kalau volume sudah cukup

- **QRIS via Midtrans/Xendit** untuk perpanjangan mandiri (biaya ~0,7–2%).
- **Auto-debit kartu** tidak realistis untuk segmen ini.
- **Paket tahunan**: bayar 10 bulan, dapat 12 (diskon ~17%) — memperbaiki arus kas dan menurunkan churn drastis. Ini sebaiknya ditawarkan **sejak hari pertama**, bukan nanti.
- **PPN**: 49rb dan 99rb sebaiknya dinyatakan **"belum termasuk PPN"** sejak awal. Kalau harus menaikkan harga karena pajak di tengah jalan, churn.

---

## 7. Ekonomi: apakah 49rb masuk akal?

Hitungan kasar, bukan proyeksi:

| Komponen | Per tenant/bulan |
|---|---|
| Harga Basic | 49.000 |
| Biaya infrastruktur (Cloudflare + Neon share) | ~2.000–5.000 |
| Biaya payment/administrasi | ~1.000–2.000 |
| **Sisa sebelum dukungan** | **~42.000–46.000** |

Artinya **setiap 30 menit bantuan manual per bulan menghabiskan margin satu tenant** (tarif Rp80rb/jam). Konsekuensinya:

1. **Onboarding harus <10 menit tanpa Anda.** Wizard 3 langkah + impor Excel + data contoh. Kalau setiap tenant butuh sesi Zoom, model 49rb tidak akan pernah untung.
2. **Bantuan lewat WA grup + basis pengetahuan**, bukan tiket pribadi. Satu grup "Pengguna Tilawati Store" untuk 50 tenant jauh lebih murah.
3. **Harga perkenalan vs harga normal.** 49rb terasa murah hari ini, tapi menaikkannya nanti menyakitkan. Dua jalan:
   - Jual 49rb sebagai **"harga 12 bulan pertama"**, lalu 79rb — dinyatakan jelas di awal, jadi bukan kenaikan mendadak.
   - Atau langsung **59rb / 119rb** dan pertahankan selamanya.
   
   Rekomendasi: 49rb/99rb dengan label **"harga perkenalan sampai 31 Des 2027"**. Angka yang Anda sebut tetap dipakai untuk percakapan awal, tetapi ada ruang naik.
4. **Target jumlah tenant untuk hidup**: pada 49rb, perlu **~60–80 tenant aktif** untuk setara satu penghasilan penuh waktu; 150 tenant baru terasa nyaman dengan dukungan. Kalau target pasarnya hanya cabang Tilawati (jumlah terbatas), **99rb adalah paket yang harus mendominasi** — arahkan semua orang ke sana, jadikan Basic sekadar pintu masuk.

### 7.1 Pertanyaan yang lebih penting dari harga

- Berapa jumlah cabang Tilawati aktif di Indonesia? Kalau <40, pasar terlalu kecil → wajib melebar ke toko kitab/pesantren umum, dan nama "Tilawati Store" jadi beban.
- Apakah Pusat mau menjual ini? Kalau ya, harga bisa jadi bagian iuran tahunan cabang dan volume melonjak.
- Apakah Tuban tetap jadi pelanggan berbayar? Kalau tidak deal, jadikan mereka **tenant pilot gratis 1 tahun** dengan imbalan testimoni + data pemakaian. Lebih bernilai daripada uang 49rb.

---

## 8. Onboarding (bagian yang menentukan hidup-matinya)

Sasaran: **dari daftar sampai nota pertama tercetak dalam 10 menit, tanpa Anda.**

| Langkah | Isi | Catatan desain |
|---|---|---|
| 1. Daftar | Email + nama toko + subdomain | Cek ketersediaan subdomain langsung |
| 2. Identitas | Logo (boleh dilewati), alamat, telepon, rekening | Boleh "isi nanti", tapi ditandai di dashboard |
| 3. Produk | Pilih: impor Excel / mulai dari katalog Tilawati / kosong | Katalog bawaan = nilai jual besar untuk cabang Tilawati |
| 4. Selesai | Layar "Coba transaksi pertama" → langsung ke Kasir | Jangan mendaratkan user di dashboard kosong |

Tambahan yang murah tapi berdampak besar:

- **Data contoh bisa dihapus satu klik** ("Hapus data demo") — banyak POS gagal karena user bingung mana data asli.
- **Checklist onboarding di dashboard** (identitas ✓, rekening ✗, produk 12 ✓, pengguna 1 ✗) — ini juga penggerak upgrade.
- **Undangan pengguna lewat link WA**, bukan email (email jarang dibuka kasir).
- **Video 90 detik per alur** (kasir, opname, laporan) di dalam aplikasi.

---

## 9. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Dukungan manual memakan margin 49rb | Model tidak untung | Onboarding self-serve, basis pengetahuan, grup WA, batasi jam dukungan |
| Tenant kecewa karena fitur "dikunci" | Churn di bulan 1 | Kunci hanya lapisan wawasan; tampilkan angka milik tenant sendiri + pratinjau |
| Satu tenant bermasalah merusak data tenant lain | Kepercayaan hilang | `tenant_id` + RLS + uji isolasi otomatis di CI |
| Data hilang / salah hapus | Fatal secara reputasi | Backup harian (Neon PITR), larangan hapus permanen dari UI tenant, ekspor mandiri |
| Pasar terlalu sempit (hanya cabang Tilawati) | Pertumbuhan berhenti | Siapkan jalur rebrand; jangan tanam "Tilawati" di kode/database, cukup di label |
| Harga 49rb jadi jangkar selamanya | Sulit naik harga | Label "harga perkenalan" + paket tahunan |
| Billing manual lupa ditagih | Pendapatan bocor | Status `grace`/`read_only` otomatis + daftar "jatuh tempo" di dashboard admin Anda |
| Tenant minta fitur khusus (seperti Tuban minta saham) | Roadmap kacau | Aturan: fitur khusus = add-on berbayar atau modul ber-flag, tidak pernah masuk paket dasar |
| Kepatuhan pajak & invoice | Sengketa | Invoice dengan nomor urut, PPN dinyatakan, arsip 10 tahun |

---

## 10. Dampak ke kode prototype (konkret)

Prototype sekarang adalah demo satu tenant dengan 5 peran hard-coded. Perubahan bertahap, dari murah ke mahal:

| # | Perubahan | File | Usaha |
|---|---|---|---|
| 1 | Buang kata "Tuban"/"Cabang Tilawati" dari UI | `index.html`, `README.md`, `views-*.js` (teks), dokumen | S |
| 2 | Definisikan paket & peta fitur di satu tempat (`PLANS`, `FEATURES`) | baru: `plan.js`; dipakai `data.js` | S |
| 3 | Filter `ROLE_NAV` & `ROUTE_ROLES` berdasarkan paket aktif | `data.js`, `ui.js` (sidebar), `events.js` | M |
| 4 | Komponen `lockedFeature()` / `limitedBanner()` | `ui.js`, `styles.css` | M |
| 5 | Flag `modules.equity_sharing` untuk menyalakan/mematikan saham & peran Pemilik Saham | `data.js`, `views-keuangan.js`, `views-laporan.js`, `views-pengaturan.js` | M |
| 6 | Tab **Langganan** di Pengaturan: paket aktif, sisa hari, riwayat invoice, tombol upgrade | `views-pengaturan.js` baru: `views-langganan.js` | M |
| 7 | Identitas cabang: unggah logo, pratinjau struk 58/80mm, prefix nota, warna aksen | `views-pengaturan.js`, `styles.css` | M |
| 8 | Peran Owner vs Admin vs Kasir vs Pengawas; hapus `vendor` dari tenant | `data.js`, `views-pengaturan.js`, `events.js` | M |
| 9 | Dashboard Platform Admin (daftar tenant, status bayar) | baru | L (butuh backend) |
| 10 | Multi-tenant nyata: `tenant_id`, RLS, subdomain, login per tenant | backend penuh (`plan.md` §5) | XL |

Nomor 1–5 bisa dikerjakan **di prototype sekarang** dan hasilnya langsung bisa dipakai sebagai bahan demo jualan ("ini tampilan paket Basic, ini yang Lengkap"). Nomor 6–8 masuk prototipe juga. Nomor 9–10 baru setelah ada 3–5 calon yang menyatakan minat.

> **Status 15 Des 2026:** nomor 1–5 sudah jalan di `prototype/` (plus tab Langganan dan penyaringan peran). Saklar paket ada di kanan atas dan di layar masuk. Modul saham default **mati**, bisa dinyalakan dari Pengaturan → Langganan.

---

## 11. Urutan kerja yang disarankan

**Fase 0 — Rapikan cerita (2–3 hari)**
Hilangkan jejak Tuban, tentukan nama produk, tulis satu halaman harga (49/99 + isi paket) yang bisa dikirim ke calon tenant.

**Fase 1 — Prototype dua paket (3–5 hari)**
Saklar "lihat sebagai Basic / Lengkap" di demo. Ini alat jual: satu tautan, calon tenant bisa membandingkan sendiri.

**Fase 2 — Demo ke 5 calon (1–2 minggu)**
Bukan membangun. Tujuannya mengumpulkan: siapa bayar, untuk fitur apa, dan berapa yang mereka anggap wajar. Perhatikan mana yang langsung minta dibukakan (itu fitur 99rb) dan mana yang tidak disentuh (kandidat dipotong).

**Fase 3 — Backend & billing minimum**
Multi-tenant, login, langganan, invoice manual, status otomatis.

**Fase 4 — Self-serve onboarding**
Baru setelah fase 2 membuktikan ada yang mau bayar.

---

## 12. Keputusan yang perlu diambil

| # | Pertanyaan | Pilihan | Dampak |
|---|---|---|---|
| D-01 | Nama produk | Tilawati Store / brand baru | Pasar & distribusi |
| D-02 | Jalur jual | Direct / Pusat / Hybrid | Harga & volume |
| D-03 | Harga | 49/99 (perkenalan) vs 59/119 (final) | Margin & kredibilitas |
| D-04 | Paket tahunan sejak awal? | Ya (disarankan) / nanti | Arus kas |
| D-05 | Modul saham | Flag + add-on / hapus | Kerja yang dibuang vs fleksibilitas |
| D-06 | Peran vendor | Jadi Platform Admin / tetap peran tenant | Keamanan |
| D-07 | Subdomain vs path | `toko.x.id` / `x.id/toko` | Kesan "milik sendiri" |
| D-08 | Trial | 14 / 30 hari | Konversi |
| D-09 | Batas Basic | 2 pengguna / 2 pengguna + 1 outlet | Posisi harga |
| D-10 | Tuban | Bayar / pilot gratis 1 tahun | Uang vs testimoni |
| D-11 | PPN | Sudah termasuk / belum termasuk | Risiko kenaikan harga |
| D-12 | Pasar | Hanya cabang Tilawati / toko kitab umum | Ukuran pasar & nama |

**Dua keputusan yang paling mendesak** karena mengubah banyak hal lain: **D-01 (nama)** dan **D-02 (jalur jual)**. Sisanya bisa diputuskan sambil demo berjalan.
