# Tilawati Store — Prototipe SaaS

Prototipe statis (HTML/CSS/JS, tanpa build step) untuk aplikasi kasir & stok yang dijual sebagai **langganan bulanan** ke toko kitab/cabang distribusi. Semua data bersifat fiktif untuk demo.

Dua paket bisa dicoba langsung di prototipe ini:

| Paket | Harga | Isi |
| --- | --- | --- |
| **Basic** | Rp49.000/bulan | Kasir, struk, produk 4 tier harga, stok, pelanggan, pengeluaran (maks 20 entri), laporan bulan berjalan |
| **Lengkap** | Rp99.000/bulan | Semua Basic + buku kas, tutup periode, rekap fee RPQ, semua laporan & ekspor, impor Excel, jejak audit, 6 pengguna |

Modul **Pembagian Saham** tidak termasuk kedua paket — modul khusus yang dinyalakan per tenant (demo: Pengaturan → Langganan).

## Cara membuka

1. Buka `prototype/index.html` langsung di browser (Chrome/Edge/Safari/Firefox terbaru).
2. Di halaman masuk, pilih **paket** (Basic / Lengkap) lalu salah satu kartu peran.
3. Ganti paket kapan saja lewat tombol paket di kanan atas untuk melihat menu yang terbuka dan terkunci.
4. Tidak perlu server atau instalasi. Font diambil dari Google Fonts; tanpa internet font memakai fallback sistem.

> Catatan: aplikasi menyimpan perubahan hanya di memori tab. Muat ulang halaman untuk kembali ke data demo awal.

### Menjalankan dengan backend Neon (opsional)

Dari folder root proyek (`25. TILAWATI-V2`): `npm run db:migrate` lalu `npm start`.
- **Landing page** (folder `landing/`) tampil di `http://localhost:3000/`.
- **Prototipe ini** tampil di `http://localhost:3000/app/`.
- API `/api/*` diteruskan ke Neon Postgres; bila terhubung, topbar menampilkan lencana **Live DB** dan identitas tenant diambil dari database. Detail: `backend/README.md`.

## Deploy untuk calon klien

Repositori ini disiapkan sebagai situs statis dengan `index.html` di root, sehingga bisa langsung dipublikasikan tanpa build step. Kode sumber: <https://github.com/Husnula/tilawati-store>.

**Cloudflare Pages (disarankan):**

1. Buka Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pilih repositori `Husnula/tilawati-store`, branch `main`.
3. Framework preset: **None**. Build command: **kosong**. Build output directory: **`/`**.
4. Klik **Save and Deploy**. Situs akan tersedia di `https://<nama-proyek>.pages.dev`.
5. Bagikan tautan tersebut ke calon klien — tidak perlu instalasi apa pun.

Tidak ada environment variable atau server yang dibutuhkan. Setiap `git push` ke `main` akan memicu deploy ulang otomatis.

**Alternatif tanpa Git:** gunakan **Cloudflare Pages → Upload assets** atau **Netlify Drop**, lalu unggah isi folder ini (bukan folder induknya).

## Peran & hal yang bisa dicoba

| Peran | Fokus demo |
| --- | --- |
| **Kasir** | Buka Kasir, pilih pelanggan, cari/scan produk, atur qty, bayar tunai/transfer, cetak nota. Kasir tidak melihat HPP, laba, atau fee RPQ. |
| **Admin Toko** | Kelola produk & harga per tier, terima stok, opname, pelanggan & fee RPQ, pengeluaran, buku kas, laporan, pengaturan, langganan. |
| **Pengawas** | Dasbor baca-saja, laporan, stok, pelanggan, keuangan (baca). Tampilan dioptimalkan untuk ponsel. |
| **Pemilik Saham** | Muncul hanya bila modul Pembagian Saham aktif: Keuntungan Saya dan tabel pemilik. |
| **Superadmin** | Pemilik SaaS. Ringkasan platform (MRR, tenant, trial, tagihan), daftar & kelola tenant, tagihan langganan, katalog paket, jejak platform. Bypass semua gerbang paket. |

> Peran **Vendor** tidak lagi menjadi peran tenant. Di produksi, akses teknis dipegang **Platform Admin** (milik penyedia) sehingga tidak bocor ke layar pelanggan.

## Panel Superadmin (pemilik SaaS)

Masuk lewat kartu **Superadmin** (`superadmin@tilawatistore.id`) untuk melihat sisi penyedia, bukan sisi toko:

- **Ringkasan platform**: MRR, ARR, ARPU, tenant aktif/trial/bermasalah, grafik MRR 5 bulan, tagihan terbaru, dan daftar “perlu tindakan”.
- **Tenant**: 7 tenant contoh (Al-Hikmah, Nurul Iman, Al-Falah, dst.) dengan pencarian, filter status, dan tombol **Kelola** — ubah paket, status (aktif/trial/tenggang/baca-saja/ditangguhkan), serta nyalakan modul Pembagian Saham per tenant.
- **Masuk sebagai tenant**: dari tabel atau dialog, superadmin bisa melihat aplikasi dari sisi tenant tersebut. Banner ungu di atas menandai mode ini dan tombol **Kembali ke platform** mengembalikan sesi.
- **Tagihan & langganan**: daftar tagihan semua tenant, status lunas/menunggu/gagal, dan tombol **Tandai lunas** (demo). Ringkasan MRR, tagihan terbuka, dan risiko churn.
- **Paket & harga**: katalog Basic/Lengkap, kontribusi MRR per paket, add-on Pembagian Saham Rp99.000/bln, catatan harga perkenalan, dan matriks fitur.
- **Jejak platform**: pendaftaran, pembayaran, perubahan paket/status, dan aktivasi modul lintas tenant.
- **Tambah tenant**: form singkat (nama, kota, pemilik, paket) yang membuat tenant trial 14 hari.

Data platform di atas fiktif dan disimpan di memori tab; backend Neon saat ini baru memuat satu tenant (Al-Hikmah), jadi panel tenant belum membaca tabel `tenants` dari database.

## Yang bisa dicoba untuk melihat gerbang paket

- **Basic**: sidebar menampilkan **Buku kas**, **Keuntungan**, dan **Jejak audit** dengan ikon gembok. Klik salah satu → layar penjelasan + tombol naik paket.
- **Basic**: tombol **Ekspor** dan **Impor Excel** membuka dialog upgrade, bukan menjalankan aksi.
- **Basic**: Pengeluaran terbuka tapi ada banner “x dari 20 entri”; Laporan terbuka dengan banner ringkas.
- **Lengkap**: semua menu terbuka, tulisan “Powered by” hilang dari struk (rencana produksi).
- **Modul saham**: nyalakan dari Pengaturan → Langganan atau dari layar terkunci. Peran Pemilik Saham langsung muncul di daftar peran.

## Alur singkat yang layak dicoba

- **Kasir → pembayaran**: tambah 2–3 produk, buka pembayaran, isi uang tunai, konfirmasi. Nota baru muncul dan nomor nota bertambah.
- **Stok → penerimaan/opname**: posting penerimaan barang lalu cek kartu stok dan nilai persediaan.
- **Laporan**: ganti periode Desember 2026 / November 2026 / Q4, lalu bandingkan paket Basic vs Lengkap (rekap fee RPQ terkunci di Basic).
- **Pengaturan → Profil toko**: ubah nama, alamat, dan catatan kaki; pratinjau kop nota ikut berubah.
- **Pengaturan → Langganan**: lihat paket aktif, batas pemakaian, riwayat tagihan, dan tombol naik paket.
- **Cetak**: tombol cetak nota membuka dialog cetak browser (A4 atau thermal 58 mm).

## Struktur file

```
prototype/
├─ index.html          # titik masuk & urutan skrip
├─ styles.css          # token desain, komponen, responsif, aturan cetak
├─ util.js             # ikon SVG, format angka/tanggal, util umum, audit
├─ data.js             # data demo, mesin harga/diskon/dana/fee, peran & navigasi
├─ plan.js             # paket langganan, peta fitur, gerbang & layar terkunci
├─ ui.js               # state, kerangka aplikasi, login, router, dialog, toast
├─ events.js           # seluruh handler aksi, input, keyboard, boot
├─ views-dashboard.js  # dasbor per peran
├─ views-kasir.js      # POS, pemilih pelanggan, pembayaran, dokumen nota
├─ views-produk.js     # tabel produk, dialog, riwayat harga, impor
├─ views-stok.js       # kartu stok, penerimaan, opname
├─ views-pelanggan.js  # pelanggan & rekap fee RPQ
├─ views-laporan.js    # laporan + gerbang per paket
├─ views-invoice.js    # detail/nota & pembatalan
├─ views-keuangan.js   # pengeluaran, buku kas, keuntungan & pembagian
├─ views-pengaturan.js # profil toko, rekening, pengguna, langganan, audit
├─ views-platform.js   # panel superadmin: platform, tenant, tagihan, paket, jejak
├─ api.js              # jembatan opsional ke backend /api (lencana Live DB)
└─ assets/logo.png
```

## Catatan demo

- Identitas tenant contoh: **Toko Kitab Al-Hikmah**, Sidoarjo. Nama, logo, dan rekening di produksi berasal dari master identitas cabang per tenant.
- Angka mengikuti contoh PRD: laba bersih Q4 2026 Rp10.000.000, dibagi 2 × Rp3.125.000 (10 lembar) dan 4 × Rp937.500 (3 lembar) — hanya tampil bila modul saham aktif.
- Nota contoh ALH/202612/0031: subtotal Rp7.365.600, Dana Pembinaan Rp253.368, total Rp7.618.968, fee RPQ Rp368.280.
- Beberapa aturan disederhanakan untuk prototipe: perubahan pengeluaran langsung memengaruhi laba periode; data tidak tersimpan permanen; tidak ada autentikasi nyata.
- Tampilan responsif diuji pada lebar 360, 390, 430, 768, 1024, dan 1440 px. Tabel panjang berubah menjadi kartu bertumpuk di ponsel; daftar jenis laporan menjadi deretan chip yang dapat digeser.
