# Design System
## Tilawati POS — Bahasa visual untuk aplikasi operasional cabang

| | |
|---|---|
| Versi | 1.2 |
| Tanggal | 9 Desember 2026 |
| Status | Draf untuk persetujuan |
| Basis | `plan.md` v1.2, `prd.md` v1.2, `wireframes.md` v1.2 |
| Rujukan merek | tilawati.org, `logo.png`, `cabang tuban.png` |
| Stack | Next.js 15 · Tailwind CSS v4 · Radix Primitives · Phosphor Icons · Cloudflare Pages |
| Cakupan | Aplikasi web (Kasir/Admin desktop-first; Pengurus & Pemilik Saham mobile-first 360–430 px), cetak A4/A5/thermal |
| Revisi 1.1 | 7 Des 2026 — Cabang Tuban, Cloudflare Pages, Pengurus mobile-first |
| Revisi 1.2 | 9 Des 2026 — lencana status pembagian saham, menu Keuangan, laporan keuangan triwulan cetak |

Dokumen ini adalah **kontrak visual**. Jika sebuah layar membutuhkan sesuatu yang tidak ada di sini, tambahkan ke dokumen ini lebih dulu, baru implementasikan. Jangan membuat token baru di dalam komponen.

---

## 1. Cara membaca dokumen ini

Tiga lapis keputusan, dari atas ke bawah:

1. **Arah** (§2–§3): kesan yang harus muncul dalam 3 detik pertama.
2. **Token** (§4–§9): warna, huruf, spasi, radius, bayangan, ikon. Ini yang dipakai kode.
3. **Komponen & pola** (§10–§16): bagaimana token dirangkai menjadi layar, tabel, dialog, dan cetak.

Aturan konflik: **token mengalahkan selera; pola mengalahkan token.** Jika sebuah pola butuh pengecualian token, pola itu yang salah dan harus diperbaiki.

---

## 2. Arah desain

### 2.1 Design read

Tilawati POS bukan landing page. Ini **peralatan kerja** yang dipakai berkali-kali sehari oleh kasir di konter (laptop), admin di belakang meja, dan pengurus yang membaca angka dari ponsel. Konteksnya: ruang terang, printer thermal berbunyi, pembeli menunggu, dan satu salah ketik berarti stok atau uang salah.

Karena itu arah visualnya:

> **Tertib, tenang, berwibawa.** Seperti buku catatan yang dijilid rapi dan meja kerja yang selalu bersih—bukan papan iklan.

Yang diambil dari tilawati.org:

- Hijau zamrud sebagai warna tindakan dan identitas.
- Tinta hijau-hitam pekat sebagai warna teks dan sidebar.
- Emas sebagai penanda nilai uang dan hal yang perlu diperhatikan—bukan hiasan.
- Instrument Sans/Serif: sans yang netral dan sedikit geometris, serif yang berwibawa untuk judul dokumen.
- Pola geometris halus, hanya di area bermerek (login, kop dokumen), tidak di area kerja.

Yang **tidak** diambil dari tilawati.org:

- Hero gelap penuh layar, headline emas besar, dan animasi masuk. Itu bahasa pemasaran, bukan bahasa alat kerja.
- Teks emas di atas latar terang. Emas hanya sah di atas tinta atau sebagai isian blok.

### 2.2 Tiga tombol dial

| Dial | Nilai | Arti konkret |
|---|---:|---|
| **Variance** (keberanian komposisi) | **3 / 10** | Hampir semua layar memakai grid yang sama: sidebar, topbar, judul, isi, aksi kanan. Tidak ada layout asimetris, tidak ada kartu miring, tidak ada hero. Satu-satunya tempat "berani" adalah layar login dan kop faktur. |
| **Motion** | **2 / 10** | Hanya motion yang menjelaskan perubahan keadaan: drawer masuk, dialog muncul, baris baru disorot 600 ms, angka total berkedip halus saat berubah. Tidak ada parallax, tidak ada animasi masuk berurutan, tidak ada counter berputar. |
| **Density** | **7 / 10** | Padat seperti aplikasi akuntansi, bukan padat seperti terminal. Baris tabel 44 px, kontrol 40 px, teks 14 px. Cukup rapat untuk memuat 20 baris tanpa menggulir di 900 px, cukup longgar untuk dipakai 8 jam. |

Angka-angka ini bukan hiasan. Jika sebuah usulan desain menaikkan variance di atas 3 (misalnya kartu statistik berukuran berbeda-beda), usulan itu ditolak kecuali ada alasan operasional.

### 2.3 Enam prinsip

1. **Angka adalah konten utama.** Nominal uang mendapat perlakuan tipografi terbaik: tabular, rata kanan, tanpa desimal, satuan di header kolom.
2. **Satu aksi utama per layar.** Tombol Zamrud penuh hanya satu. Sisanya sekunder atau tersier.
3. **Status tidak pernah hanya warna.** Selalu ada teks atau ikon di samping titik warna.
4. **Kejujuran sistem.** Jika harga belum ada, tulis "Belum diisi", bukan `0`. Jika gagal, katakan data tidak berubah.
5. **Kepadatan yang dapat dipindai.** Garis horizontal tipis, bukan zebra berat. Mata mengikuti kolom, bukan kotak.
6. **Diam saat benar.** Tidak ada konfeti, tidak ada toast yang tidak perlu. Konfirmasi hanya untuk hal yang mengubah uang, stok, atau hak akses.

---

## 3. Identitas & logo

### 3.1 Logo

`logo.png` adalah kaligrafi Arab Tilawati, 200×200 px, latar transparan, warna hijau gelap sekitar `#006D43`.

| Aturan | Nilai |
|---|---|
| Ukuran minimum | 24 px (ikon sidebar), 32 px (topbar mobile), 56 px (login), 18 mm (kop cetak) |
| Ruang kosong | Minimal 25% tinggi logo di semua sisi |
| Latar yang diizinkan | Putih `#FFFFFF`, kertas `#F7F9F8`, tinta `#04140E` |
| Latar yang dilarang | Emas, foto, pola ramai, gradien |
| Perubahan warna | Hanya versi putih penuh untuk latar tinta; jangan menggeser hue |
| Regangan | Jangan pernah mengubah rasio; selalu `object-fit: contain` |
| Bayangan | Tidak ada |

Di sidebar, logo tampil 28×28 di dalam kotak 40×40 dengan radius 12 dan latar `rgba(255,255,255,0.06)`. Di sebelahnya wordmark teks **"Tilawati"** 15 px semi-bold putih + **"POS"** 11 px, `letter-spacing .08em`, warna mint `#6EE7B7`.

### 3.2 Nada merek di dalam aplikasi

- Nama produk ditulis **Tilawati POS** (bukan "TILAWATI POS" atau "TilawatiPOS").
- Nama cabang ditulis lengkap: **Cabang Tuban** (atau **Tilawati Tuban** pada kop/header), bukan "TBN" kecuali di nomor dokumen.
- Jangan memakai kata "smart", "digital", "modern", "revolusioner" di antarmuka.
- Tidak ada maskot, ilustrasi stok, atau emoji di UI. Satu-satunya ornamen adalah pola geometris di login dan garis pemisah.

---

## 4. Warna

### 4.1 Palet dasar

Semua nilai dalam OKLCH untuk Tailwind v4, dengan hex sebagai rujukan desain.

| Nama | Hex | OKLCH | Peran |
|---|---|---|---|
| `ink` | `#04140E` | `oklch(0.19 0.03 160)` | Teks utama, sidebar, kop cetak |
| `ink-soft` | `#0F1F18` | `oklch(0.24 0.03 160)` | Latar sidebar hover, panel gelap |
| `forest` | `#0B3D2E` | `oklch(0.33 0.06 160)` | Permukaan gelap sekunder, grafik |
| `primary` | `#059669` | `oklch(0.63 0.15 160)` | Merek, grafik, aksen non-teks |
| `primary-strong` | `#047857` | `oklch(0.53 0.13 160)` | Tombol utama, tautan, teks aksen |
| `primary-deep` | `#065F46` | `oklch(0.42 0.10 160)` | Hover tombol, header tabel |
| `mint` | `#00D294` | `oklch(0.78 0.17 165)` | Sorotan di latar gelap, garis fokus sidebar |
| `mint-soft` | `#A7F3D0` | `oklch(0.91 0.09 165)` | Teks di atas tinta, lencana gelap |
| `mint-wash` | `#ECFDF5` | `oklch(0.98 0.02 165)` | Latar pilihan, baris aktif |
| `gold` | `#FFD236` | `oklch(0.88 0.16 95)` | Penekanan nilai uang, highlight |
| `gold-deep` | `#8A6A00` | `oklch(0.55 0.11 90)` | Teks emas di latar terang (AA) |
| `paper` | `#F7F9F8` | `oklch(0.98 0.005 160)` | Latar aplikasi |
| `surface` | `#FFFFFF` | `oklch(1 0 0)` | Kartu, tabel, dialog |
| `line` | `#E3EAE6` | `oklch(0.93 0.01 160)` | Garis pemisah |
| `line-strong` | `#CBD8D1` | `oklch(0.87 0.02 160)` | Border input, garis tabel header |
| `muted` | `#52655C` | `oklch(0.52 0.02 160)` | Teks sekunder, label |
| `faint` | `#7A8B81` | `oklch(0.63 0.02 160)` | Ikon dekoratif, teks nonaktif (bukan untuk placeholder atau teks penting) |
| `danger` | `#B42318` | `oklch(0.47 0.19 27)` | Batal, hapus, saldo negatif |
| `danger-wash` | `#FEE2E2` | `oklch(0.94 0.04 27)` | Latar galat |
| `warning` | `#C2410C` | `oklch(0.55 0.17 45)` | Peringatan stok |
| `warning-wash` | `#FEF3C7` | `oklch(0.97 0.06 90)` | Latar peringatan |
| `info` | `#1E40AF` | `oklch(0.42 0.17 265)` | Informasi netral, tautan sekunder |
| `info-wash` | `#DBEAFE` | `oklch(0.94 0.04 265)` | Latar informasi |

**Dilarang:** ungu, biru muda default Tailwind, gradien dua warna, `backdrop-filter`, dan semua warna yang tidak ada di tabel ini.

### 4.2 Rasio kontras terukur

Nilai dihitung dengan rumus WCAG 2.x. Ambang AA: 4,5:1 untuk teks normal, 3:1 untuk teks ≥ 18,66 px bold / 24 px regular dan komponen UI.

| Kombinasi | Rasio | Lolos | Pemakaian |
|---|---:|---|---|
| ink `#04140E` di putih | **18,9** | AAA | Teks utama |
| muted `#52655C` di putih | **6,2** | AA | Label, teks sekunder |
| muted di `paper` `#F7F9F8` | **5,9** | AA | Teks sekunder di latar aplikasi |
| putih di `primary-strong` `#047857` | **5,5** | AA | Tombol utama |
| putih di `primary-deep` `#065F46` | **7,7** | AAA | Hover tombol |
| putih di `primary` `#059669` | 3,8 | AA besar / UI | Hanya ikon, garis, grafik—**bukan teks** |
| mint `#6EE7B7` di ink | **12,4** | AAA | Aksen sidebar |
| white di ink | **18,9** | AAA | Sidebar |
| gold `#FFD236` di ink | **13,1** | AAA | Angka penting di panel gelap |
| gold di `forest` `#0B3D2E` | **8,4** | AAA | Aksen gelap |
| gold-deep `#8A6A00` di putih | **5,1** | AA | Label "Dana Pembinaan" di kertas |
| danger di putih | **6,6** | AA | Teks galat |
| `#78350F` di `warning-wash` | **8,2** | AAA | Teks peringatan |
| faint `#7A8B81` di putih | 3,6 | Gagal teks | Hanya ikon dekoratif dan teks nonaktif; placeholder memakai `muted` |
| putih di `primary` `#059669` | 3,8 | Gagal teks | Jangan pakai untuk label tombol |

**Aturan praktis:** tombol Zamrud selalu memakai `primary-strong` sebagai latar, bukan `primary`. `#059669` adalah warna merek untuk grafik dan aksen, bukan untuk teks putih kecil.

### 4.3 Warna semantik di kode

Jangan memakai nama palet langsung di komponen (`bg-emerald-700`). Pakai token semantik:

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--color-bg` | paper | Latar halaman |
| `--color-surface` | white | Kartu, tabel, dialog |
| `--color-surface-sunken` | `#F1F5F3` | Header tabel, area filter |
| `--color-text` | ink | Teks utama |
| `--color-text-muted` | muted | Label, meta |
| `--color-text-inverse` | white | Teks di atas tinta |
| `--color-border` | line | Garis biasa |
| `--color-border-strong` | line-strong | Input, batas tabel |
| `--color-action` | primary-strong | Tombol, tautan |
| `--color-action-hover` | primary-deep | Hover |
| `--color-focus` | mint | Cincin fokus di latar gelap |
| `--color-focus-light` | primary-strong | Cincin fokus di latar terang |
| `--color-highlight` | mint-wash | Baris terpilih, latar ringkasan |
| `--color-money` | ink | Nominal netral |
| `--color-money-emphasis` | gold-deep di kertas, gold di tinta | Total, Dana Pembinaan |
| `--color-danger` | danger | Aksi destruktif, saldo negatif |
| `--color-warning` | warning | Stok menipis |
| `--color-info` | info | Pesan netral |

### 4.4 Warna per tingkat harga

Empat tier harga harus dapat dibedakan tanpa bergantung pada warna saja, karena kasir dan admin sering melihat layar bersama:

| Tier | Teks | Latar | Penanda |
|---|---|---|---|
| HET | ink | `#F1F5F3` | Label "HET" |
| CABANG | `#7C2D12` | `#FEF3C7` | Label "MODAL" + ikon kunci |
| RPQ | `#1E3A8A` | `#DBEAFE` | Label "RPQ" |
| LEMBAGA | `#065F46` | `#ECFDF5` | Label "LEMBAGA" |

Warna ini hanya untuk lencana tier. Jangan mewarnai seluruh baris tabel dengan warna tier—baris menjadi ramai dan kontras teks turun.

---

## 5. Tipografi

### 5.1 Keluarga huruf

| Peran | Font | Fallback | Alasan |
|---|---|---|---|
| UI & teks | **Instrument Sans** | `IBM Plex Sans Arabic`, `Segoe UI`, system-ui | Sama dengan situs Tilawati; x-height tinggi, angka jelas, netral tanpa terasa korporat |
| Judul dokumen | **Instrument Serif** | Georgia, serif | Hanya untuk judul faktur/laporan cetak dan halaman login; memberi bobot resmi |
| Angka & kode | Instrument Sans + `font-variant-numeric: tabular-nums` | — | Nomor nota, harga, qty harus rata kolom |
| Arab | **Noto Naskh Arabic** | Amiri | Hanya jika teks Arab muncul (doa di footer faktur); logo tetap gambar |

Muat tiga weight: 400 untuk teks, 500 untuk tombol dan label, 600 untuk judul dan angka penting. Lebih dari tiga weight membuat halaman berat dan tidak konsisten.

### 5.2 Skala

Basis aplikasi **14 px**, bukan 16 px. Alasan: tabel harga dan keranjang butuh kepadatan; 14 px masih nyaman untuk teks pendek dan sudah standar aplikasi administrasi.

| Token | Ukuran / line-height | Weight | Pemakaian |
|---|---|---|---|
| `text-2xs` | 11 / 16 | 500 | Label lencana, kode dokumen kecil, footer cetak |
| `text-xs` | 12 / 16 | 500 | Label kolom, meta, bantuan field |
| `text-sm` | 13 / 20 | 400 | Tabel padat, teks sekunder |
| `text-base` | 14 / 22 | 400 | Teks aplikasi default, input, tombol |
| `text-md` | 16 / 24 | 600 | Judul kartu, nama produk di keranjang |
| `text-lg` | 20 / 28 | 600 | Judul halaman |
| `text-xl` | 24 / 32 | 600 | Angka metrik dashboard |
| `text-2xl` | 32 / 40 | 600 | Total di layar pembayaran |
| `text-display` | 40 / 48 | 400 (Serif) | Hanya judul login |

Aturan:

- Jangan memakai lebih dari **tiga ukuran** dalam satu panel.
- Judul halaman `text-lg`; topbar tidak memuat judul besar.
- Tidak ada `text-3xl` ke atas di dalam aplikasi. Angka besar hanya di dashboard dan pembayaran.
- Huruf kapital semua hanya untuk label 11–12 px dengan `letter-spacing: 0.06em`. Jangan untuk kalimat.

### 5.3 Angka & mata uang

```css
.num { font-variant-numeric: tabular-nums lining-nums; }
```

- Semua nominal memakai `tabular-nums`; tanpa itu kolom harga bergoyang dan sulit dipindai.
- Di teks: `Rp7.618.968` (tanpa spasi setelah Rp, titik ribuan).
- Di tabel: `7.618.968` dan satuan `Rp` muncul sekali di header kolom.
- Jangan memakai desimal untuk rupiah. Persentase satu desimal: `16,4%`.
- Qty rata kanan, tanpa pemisah ribuan di bawah 10.000 (`200`, `2.000`).
- Nomor dokumen memakai `font-feature-settings: "tnum"` dan tidak pernah dipotong dengan elipsis; jika sempit, turunkan ukuran satu langkah.

### 5.4 Panjang baris & perataan

- Teks paragraf maksimal **72 karakter**; di panel sempit 60.
- Teks rata kiri. Jangan rata kanan-kiri (justify).
- Nominal dan qty rata kanan. Teks lain rata kiri.
- Judul tabel dikapitalkan seperti kalimat ("Nama barang"), bukan Title Case.
- Jangan memakai `text-transform: uppercase` pada nama produk atau pelanggan.

---

## 6. Spasi, grid, dan tata letak

### 6.1 Skala spasi

Basis 4 px. Hanya nilai berikut yang boleh dipakai:

`2 · 4 · 6 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`

Artinya: `gap-1` (4), `gap-2` (8), `gap-3` (12), `gap-4` (16), `gap-5` (20), `gap-6` (24), `gap-8` (32), `gap-10` (40), `gap-12` (48), `gap-16` (64). Tidak ada `13px`, `18px`, `30px`.

### 6.2 Kerangka aplikasi

| Elemen | Ukuran | Catatan |
|---|---|---|
| Sidebar | **248 px** (collapsed 72 px) | Tetap, gelap, tidak ikut menggulir; tersembunyi di `< 768 px` |
| Navigasi bawah (ponsel) | **56 px** (+ safe-area) | Tampil di `< 768 px` untuk Pengurus: 4 item, target sentuh ≥ 44×44 px |
| Topbar | **64 px** (56 px di ponsel) | Tetap, putih, garis bawah 1 px |
| Padding konten | 32 px horizontal, 24 px vertikal | 20 px di `< 1280 px`; 16 px di `< 768 px` |
| Lebar konten maksimum | 1440 px (tabel), 720 px (form), 680 px (teks) | Konten tidak pernah melebar penuh di monitor 27" |
| Jarak antar-kartu | 16 px | 24 px antar-blok besar |
| Tinggi baris tabel | 44 px (padat 36 px) | 20 baris terlihat di 900 px |
| Tinggi kontrol | 40 px (sm 32, lg 48) | Target sentuh minimum 44 px di tablet dan ponsel |

Grid 12 kolom dengan gutter 24 px dipakai hanya untuk dashboard dan form dua kolom. Halaman tabel memakai satu kolom penuh.

### 6.3 Z-index

| Lapis | Nilai | Isi |
|---|---|---|
| Dasar | 0 | Konten |
| Sticky | 10 | Header tabel, footer total |
| Topbar/sidebar | 20 | Navigasi |
| Dropdown | 30 | Menu, select |
| Overlay | 40 | Latar dialog |
| Dialog | 50 | Modal, drawer |
| Toast | 60 | Notifikasi |
| Tooltip | 70 | Petunjuk |

Jangan membuat z-index baru di luar tabel ini.

---

## 7. Radius, garis, dan elevasi

### 7.1 Radius

Empat nilai, tidak lebih:

| Token | Nilai | Dipakai |
|---|---|---|
| `radius-sm` | **8 px** | Lencana kecil, keycap, thumbnail, item menu |
| `radius-md` | **12 px** | Input, tombol, select, kartu, baris yang dapat diklik |
| `radius-lg` | **16 px** | Dialog, drawer, panel besar, kartu metrik |
| `radius-full` | 999 px | Lencana status, chip filter, avatar |

Aturan: **satu radius per komponen.** Jangan membuat tombol 12 px di dalam kartu 16 px dengan input 10 px. Jika sebuah elemen bersarang, turunkan satu langkah (16 → 12 → 8), tidak lebih.

### 7.2 Garis

- Garis default 1 px `line`. Di layar Retina tetap 1 px logis.
- Garis tabel: hanya horizontal, 1 px `line`. Tidak ada grid penuh.
- Garis header tabel: 1 px `line-strong` di bawah header.
- Garis fokus: 2 px, offset 2 px.
- Jangan memakai border `dashed` kecuali area unggah file dan slot tanda tangan.

### 7.3 Elevasi

Hanya tiga tingkat. Bayangan hijau-netral, bukan hitam pekat, karena latar aplikasi juga kehijauan.

| Token | Nilai | Dipakai |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(4,20,14,.06)` | Kartu, baris terangkat |
| `shadow-md` | `0 4px 12px rgba(4,20,14,.08), 0 1px 2px rgba(4,20,14,.04)` | Dropdown, popover |
| `shadow-lg` | `0 16px 48px rgba(4,20,14,.16)` | Dialog, drawer |

Tidak ada bayangan pada tombol, input, atau sidebar. Kartu memakai garis 1 px, bukan bayangan, agar tabel tetap tenang. Efek kaca, blur latar, dan bayangan berwarna dilarang.

---

## 8. Ikon

**Phosphor Icons**, weight `regular` (stroke 1,5 px), ukuran 16 / 20 / 24 px.

| Ukuran | Konteks |
|---|---|
| 16 | Di dalam tombol kecil, lencana, tabel aksi |
| 20 | Navigasi sidebar, tombol default, input dengan ikon |
| 24 | Keadaan kosong, header kartu metrik |

Aturan:

- Ikon **selalu** disertai label teks, kecuali tombol ikon yang punya `aria-label` dan tooltip.
- Jangan mencampur set ikon. Tidak ada emoji sebagai ikon.
- Ikon tidak diwarnai berbeda dari teks di sebelahnya, kecuali ikon status.
- Ikon di sidebar 20 px, warna `rgba(255,255,255,.62)`; aktif menjadi mint penuh.
- Panah (`CaretRight`, `ArrowRight`) 16 px untuk navigasi, bukan 24 px.
- Ikon status: `CheckCircle` sukses, `WarningCircle` peringatan, `XCircle` galat, `Info` netral. Selalu dengan teks.

Pemetaan navigasi:

| Menu | Ikon |
|---|---|
| Dashboard | `SquaresFour` |
| Kasir | `CashRegister` |
| Produk | `Books` |
| Stok | `Package` |
| Pelanggan | `UsersThree` |
| Keuangan (Pengeluaran, Buku kas) | `Wallet` (Pengeluaran `Receipt` bila grup diperluas) |
| Keuntungan & saham | `ChartPieSlice` |
| Laporan | `ChartBar` |
| Pengaturan | `GearSix` |

---

## 9. Token Tailwind v4

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  /* Warna */
  --color-ink: #04140e;
  --color-ink-soft: #0f1f18;
  --color-forest: #0b3d2e;
  --color-primary: #059669;
  --color-primary-strong: #047857;
  --color-primary-deep: #065f46;
  --color-mint: #00d294;
  --color-mint-soft: #a7f3d0;
  --color-mint-wash: #ecfdf5;
  --color-gold: #ffd236;
  --color-gold-deep: #8a6a00;
  --color-paper: #f7f9f8;
  --color-surface: #ffffff;
  --color-sunken: #f1f5f3;
  --color-line: #e3eae6;
  --color-line-strong: #cbd8d1;
  --color-muted: #52655c;
  --color-faint: #7a8b81;
  --color-danger: #b42318;
  --color-danger-wash: #fee2e2;
  --color-warning: #c2410c;
  --color-warning-wash: #fef3c7;
  --color-info: #1e40af;
  --color-info-wash: #dbeafe;

  /* Tipografi */
  --font-sans: "Instrument Sans", "IBM Plex Sans Arabic", "Segoe UI", system-ui, sans-serif;
  --font-serif: "Instrument Serif", Georgia, serif;
  --font-arabic: "Noto Naskh Arabic", Amiri, serif;

  --text-2xs: 0.6875rem;
  --text-2xs--line-height: 1rem;
  --text-xs: 0.75rem;
  --text-xs--line-height: 1rem;
  --text-sm: 0.8125rem;
  --text-sm--line-height: 1.25rem;
  --text-base: 0.875rem;
  --text-base--line-height: 1.375rem;
  --text-md: 1rem;
  --text-md--line-height: 1.5rem;
  --text-lg: 1.25rem;
  --text-lg--line-height: 1.75rem;
  --text-xl: 1.5rem;
  --text-xl--line-height: 2rem;
  --text-2xl: 2rem;
  --text-2xl--line-height: 2.5rem;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;

  /* Bayangan */
  --shadow-sm: 0 1px 2px rgb(4 20 14 / 0.06);
  --shadow-md: 0 4px 12px rgb(4 20 14 / 0.08), 0 1px 2px rgb(4 20 14 / 0.04);
  --shadow-lg: 0 16px 48px rgb(4 20 14 / 0.16);

  /* Gerak */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 120ms;
  --duration-base: 180ms;
  --duration-slow: 240ms;
}

@layer base {
  html {
    -webkit-text-size-adjust: 100%;
  }

  body {
    background: var(--color-paper);
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: var(--text-base);
    line-height: var(--text-base--line-height);
    -webkit-font-smoothing: antialiased;
  }

  ::selection {
    background: var(--color-mint-soft);
    color: var(--color-ink);
  }

  :focus-visible {
    outline: 2px solid var(--color-primary-strong);
    outline-offset: 2px;
    border-radius: var(--radius-sm);
  }

  .num {
    font-variant-numeric: tabular-nums lining-nums;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Catatan implementasi:

- Jangan menambahkan `--color-emerald-*` bawaan Tailwind ke komponen. Semua warna lewat token di atas.
- `@theme` menghasilkan utility (`bg-surface`, `text-muted`, `border-line`). Itu yang dipakai, bukan arbitrary value `bg-[#047857]`.
- Jika butuh opacity, pakai `bg-ink/60`, bukan hex baru.

---

## 10. Komponen

Semua komponen dibangun di atas Radix Primitives (Dialog, Popover, Select, Tabs, Toast, Tooltip) agar fokus, Escape, dan ARIA benar sejak awal. Gaya ditulis dengan Tailwind. Tidak ada library UI yang membawa gayanya sendiri.

### 10.1 Tombol

| Varian | Latar | Teks | Border | Dipakai |
|---|---|---|---|---|
| Primary | `primary-strong` | putih | — | Satu aksi utama: "Bayar", "Simpan", "Posting" |
| Secondary | putih | ink | `line-strong` | Aksi pendamping: "Batal", "Cetak" |
| Ghost | transparan | muted → ink | — | Aksi dalam baris tabel, ikon |
| Danger | `danger` | putih | — | "Batalkan nota", "Hapus" |
| Gold | `gold` | ink | — | Hanya di panel gelap untuk aksi finansial khusus |

Ukuran: tinggi 40 px (sm 32, lg 48), padding horizontal 16 px, gap ikon 8 px, radius 12, font 14 px weight 500.

Keadaan:

| Keadaan | Perubahan |
|---|---|
| Hover | Primary → `primary-deep`; secondary → latar `sunken`; ghost → latar `sunken` |
| Active | Turun 1 px (`translate-y-[1px]`), tanpa bayangan |
| Focus | Cincin 2 px `primary-strong`, offset 2 px |
| Disabled | Opasitas 45%, kursor `not-allowed`, tidak ada hover |
| Loading | Spinner 16 px di kiri teks, teks berubah ("Menyimpan…"), nonaktif, lebar dipertahankan |
| Ikon-saja | 40×40, `aria-label` wajib, tooltip |

Aturan: **maksimal satu tombol Primary per layar.** Jika ada dua aksi sama penting, salah satunya harus Secondary. Tombol destruktif selalu di kanan, berlabel spesifik ("Batalkan nota"), tidak pernah "OK".

### 10.2 Input & form

- Tinggi 40 px, padding 12 px, radius 12, border 1 px `line-strong`, latar putih.
- Label di atas input, 12 px weight 500 `muted`, jarak 6 px. Placeholder bukan pengganti label dan memakai warna `muted` (bukan `faint`).
- Field wajib ditandai `*` setelah label, warna `danger`, dengan `aria-required`.
- Bantuan di bawah field 12 px `muted`, jarak 4 px.
- Galat: border `danger`, teks galat 12 px `danger` di bawah field, ikon 16 px. Fokus otomatis ke field pertama yang salah.
- Fokus: border `primary-strong` + cincin 3 px `mint-wash`.
- Disabled: latar `sunken`, teks `faint`.
- Input uang: prefix `Rp` di kiri dalam kotak terpisah, angka rata kanan, `tabular-nums`, pemisah ribuan otomatis saat blur.
- Input qty: stepper 32 px di kanan, tombol `−` `+`, boleh diketik.
- Select: chevron 16 px di kanan, menu radius 12, item 36 px, item terpilih bertanda centang.
- Textarea: minimum 3 baris, dapat diperbesar vertikal saja.

Tata letak form: satu kolom maksimal 560 px; dua kolom hanya untuk field pendek berpasangan (kode + satuan, qty + harga). Jangan menaruh lebih dari dua field per baris.

### 10.3 Tabel

Tabel adalah komponen terpenting setelah tombol.

| Atribut | Nilai |
|---|---|
| Header | 12 px, weight 600, `muted`, latar `sunken`, tinggi 40 px, sticky |
| Baris | 44 px, garis bawah 1 px `line`, hover `#FAFCFB` |
| Sel | Padding 12 px horizontal; kolom pertama 16 px kiri |
| Angka | Rata kanan, `tabular-nums` |
| Baris terpilih | Latar `mint-wash`, garis kiri 3 px `primary` |
| Baris total | Latar `sunken`, weight 600, garis atas 1 px `line-strong` |
| Aksi baris | Muncul saat hover/fokus, maksimal 3 ikon, atau menu `⋯` |
| Sort | Panah 12 px di header, satu kolom aktif |
| Kosong | Baris kosong 120 px dengan pesan dan satu aksi |

Aturan:

- Jangan memakai zebra stripe. Garis horizontal sudah cukup.
- Kolom aksi selalu paling kanan dan lebarnya tetap.
- Nama dokumen dan SKU memakai `tabular-nums` dan tidak boleh terpotong.
- Header sticky saat menggulir; total tetap terlihat di footer sticky.
- Di bawah 1024 px, tabel administratif menggulir horizontal dengan kolom pertama sticky; pada tampilan ponsel Pengurus (`< 768 px`), tabel nota, laporan, dan audit log berubah menjadi daftar kartu bertumpuk agar terbaca tanpa gulir horizontal.
- Nomor halaman di kanan bawah: "Baris 1–20 dari 67".

### 10.4 Lencana & status

Bentuk pil, tinggi 22 px, padding 0 8 px, font 11 px weight 600, `letter-spacing .02em`.

| Status | Teks | Warna |
|---|---|---|
| Lunas | `LUNAS` | teks `#065F46`, latar `mint-wash` |
| Transfer | `TRANSFER` | teks `#1E3A8A`, latar `info-wash` |
| Tunai | `TUNAI` | teks ink, latar `sunken` |
| Batal | `BATAL` | teks `#991B1B`, latar `danger-wash` |
| Draf | `DRAF` | teks `#78350F`, latar `warning-wash` |
| Stok menipis | `MENIPIS` | teks `#78350F`, latar `warning-wash` |
| Stok habis | `HABIS` | teks `#991B1B`, latar `danger-wash` |
| Fee belum | `BELUM DISERAHKAN` | teks `#78350F`, latar `warning-wash` |
| Fee sudah | `SUDAH DISERAHKAN` | teks `#065F46`, latar `mint-wash` |
| Pembagian dihitung | `DIHITUNG` | teks `#78350F`, latar `warning-wash` |
| Pembagian dibayar | `DIBAYAR` | teks `#065F46`, latar `mint-wash` |
| Periode rugi | `RUGI` | teks `#991B1B`, latar `danger-wash` |
| Pengeluaran diposting | `DIPOST` | teks ink, latar `sunken` |
| Pengeluaran dibatalkan | `VOID` | teks `#991B1B`, latar `danger-wash` |
| Periode ditutup | `DITUTUP` | teks `#065F46`, latar `mint-wash` |

Lencana selalu memuat teks. Titik warna (6 px) boleh ditambahkan di kiri sebagai penguat, bukan pengganti.

### 10.5 Kartu

- Latar putih, border 1 px `line`, radius 16, padding 20, `shadow-sm`.
- Judul kartu 12 px uppercase `muted` + nilai 24 px weight 600 `tabular-nums` + sub 12 px `muted`.
- Kartu yang dapat diklik: hover border `line-strong`, seluruh kartu fokus-able, `aria-label` menjelaskan tujuan.
- Jangan menaruh lebih dari satu aksi di kartu. Aksi berupa tautan teks di kanan bawah.
- Kartu metrik tidak boleh memiliki warna latar berbeda-beda; variasi hanya pada ikon dan teks.

### 10.6 Dialog & drawer

| Ukuran | Lebar | Dipakai |
|---|---|---|
| Konfirmasi | 480 px | Batal, hapus, peringatan |
| Form | 560 px | Tambah pelanggan, rekening |
| Pemilih | 640 px | Pilih pelanggan, cari produk |
| Drawer | 480 px dari kanan | Detail nota, riwayat harga, filter laporan |

- Latar overlay `rgba(4,20,14,.40)`, tanpa blur.
- Radius 16, `shadow-lg`, padding 24.
- Judul 16 px weight 600; deskripsi 14 px `muted`; aksi di kanan bawah (Primary paling kanan).
- Tombol tutup `X` 20 px di kanan atas, area sentuh 40 px.
- Fokus terperangkap; `Esc` menutup; fokus kembali ke pemicu.
- Dialog destruktif: ringkasan dampak dalam kotak `danger-wash` + field alasan wajib.
- Drawer masuk 240 ms `ease-out`; dialog 180 ms fade + scale 98% → 100%.

### 10.7 Toast

- Muncul kanan bawah, lebar 360 px, radius 12, `shadow-md`, border kiri 3 px sesuai jenis.
- Isi: ikon, judul 14 px weight 600, deskripsi 13 px, aksi teks (maks. 1).
- Durasi 5 detik; tidak menutup otomatis jika ada aksi penting (mis. "Cetak").
- Maksimal 3 toast bertumpuk; yang lama terdorong keluar.
- Tidak dipakai untuk galat validasi form (itu di bawah field) atau galat sistem (itu panel).

### 10.8 Navigasi sidebar

- Latar `ink`, lebar 248 px, padding 16 px.
- Item 40 px, radius 12, gap 10 px, ikon 20 px, teks 14 px weight 500 warna `rgba(255,255,255,.72)`.
- Hover: latar `rgba(255,255,255,.06)`, teks putih.
- Aktif: latar `rgba(0,210,148,.12)`, teks `mint-soft`, ikon mint, garis kiri 3 px mint.
- Grup dipisah garis `rgba(255,255,255,.08)` dengan jarak 16 px.
- Bawah: avatar inisial 32 px, nama 13 px putih, peran 11 px `rgba(255,255,255,.55)`, tombol keluar ikon.
- Collapsed 72 px: hanya ikon, tooltip di kanan, logo tetap terlihat.
- Sidebar tidak pernah berisi lebih dari 8 item tingkat atas. Submenu memakai accordion, bukan flyout bertingkat.
- Di ponsel (`< 768 px`), sidebar digantikan **navigasi bawah** setinggi 56 px (+ `env(safe-area-inset-bottom)`) dengan 4 item utama Pengurus (`Dashboard`, `Laporan`, `Stok`, `Lainnya`), masing-masing area sentuh ≥ 44×44 px.

### 10.9 Topbar

- Tinggi 64 px, latar putih, border bawah 1 px `line`, padding 0 32 px (56 px dan padding 0 16 px di `< 768 px`).
- Kiri: breadcrumb atau judul konteks 14 px; opsional tombol kembali. Di ponsel, tampilkan logo 32 px + nama cabang ringkas.
- Kanan: pencarian global (jika ada), periode, notifikasi, avatar.
- Tidak ada logo di topbar desktop (logo ada di sidebar).
- Sticky; tidak ikut tercetak.

### 10.10 Tab

- Tab garis bawah: teks 14 px, padding 12 px 0, jarak antar-tab 24 px.
- Aktif: teks ink weight 600, garis bawah 2 px `primary-strong`.
- Tidak aktif: `muted`, hover ink.
- Tab tidak dipakai untuk wizard; wizard memakai stepper.

### 10.11 Keadaan kosong, memuat, galat

| Keadaan | Spesifikasi |
|---|---|
| Kosong | Ikon 40 px `line-strong`, judul 16 px weight 600, satu kalimat 13 px `muted` (maks. 2 baris), satu tombol Secondary. Padding vertikal 64 px. |
| Memuat tabel | 8 baris skeleton tinggi 44 px, lebar acak 40–90%, animasi pulse 1,6 s, tanpa spinner penuh layar. |
| Memuat aksi | Tombol menyempit? Tidak—lebar tetap, spinner 16 px, teks "Menyimpan…". |
| Galat sistem | Panel `danger-wash`, ikon, judul "Transaksi gagal disimpan", jaminan "Stok tidak berubah", ID kejadian monospace, tombol "Coba lagi". |
| Galat jaringan | Banner atas layar, 1 baris, ikon, tombol "Coba lagi", tetap terlihat sampai pulih. |
| Tanpa izin | Halaman 403: ikon kunci, "Anda tidak memiliki akses ke halaman ini", tombol "Kembali ke Dashboard". |
| Sesi habis | Dialog login ulang di atas layar saat ini; keranjang tetap. |

### 10.12 Komponen domain

**Baris keranjang**

```
┌────────────────────────────────────────────┐
│ Tilawati Peraga 1                 PRG-001  │
│ 150 × 39.900                   5.985.000   │
│ Diskon 4% · qty > 120            -239.400  │
└────────────────────────────────────────────┘
```

- Nama 14 px weight 600; SKU 11 px `muted` di kanan.
- Baris kedua: qty × harga (13 px `muted`) dan subtotal (14 px, tabular, kanan).
- Diskon: teks 12 px `primary-deep` dengan latar `mint-wash` selebar konten, bukan baris penuh berwarna.
- Jika harga belum ada: latar `danger-wash`, teks "Harga LEMBAGA belum diisi", tombol "Isi harga" hanya untuk Admin.

**Ringkasan uang**

- Label kiri 13 px `muted`, nilai kanan 14 px tabular.
- Total: label 12 px uppercase weight 600, nilai 24 px weight 600, garis atas 1 px.
- Dana Pembinaan memakai label dengan ikon `HandHeart` 16 px dan warna `gold-deep`—satu-satunya tempat emas muncul di area terang.
- Kembalian: latar `mint-wash`, padding 8 px 12 px, radius 8, nilai weight 600.

**Lencana tier**

- Pil 20 px, font 10 px weight 700, `letter-spacing .04em`.
- "MODAL" selalu disertai ikon kunci dan hanya untuk Admin/Pengurus.

**Ringkasan laba & pembagian**

```text
┌──────────────────────────────────────────┐
│ LABA BERSIH 2026-Q4           DIHITUNG   │
│ Rp10.000.000                             │
│ Omzet 90.000.000 − HPP 62.000.000        │
│ − Pengeluaran 18.000.000                 │
└──────────────────────────────────────────┘
```

- Nilai laba bersih memakai `text-xl` 24 px tabular; label kecil uppercase di atas.
- Baris rincian (omzet, HPP, pengeluaran) 13 px `muted`; tanda `−`/`=` rata kiri tebal.
- Porsi & hak di tabel pemilik memakai tabular; lencana status pembagian selalu berteks.
- Baris penyeimbang pembulatan diberi catatan kaki kecil "termasuk penyesuaian pembulatan", bukan disembunyikan.
- Warna hak uang memakai `--color-money` biasa; tidak boleh latar berbeda per pemilik.

**Indikator stok**

- Teks "120 eks" 13 px; jika ≤ minimum, tambahkan `WarningCircle` 14 px `warning` dan teks "menipis".
- Jangan memakai progress bar untuk stok; tidak ada kapasitas maksimum yang bermakna.

---

## 11. Data visualization

Grafik hanya ada di dashboard. Laporan operasional memakai tabel, bukan grafik. Tidak ada grafik dekoratif.

### 11.1 Palet

| Peran | Warna |
|---|---|
| Seri utama (penjualan) | `primary` `#059669` |
| Seri sekunder (laba) | `forest` `#0B3D2E` |
| Penekanan (Dana Pembinaan) | `gold` `#FFD236` |
| Negatif/retur | `danger` `#B42318` |
| Netral/target | `line-strong` `#CBD8D1` |
| Teks sumbu | `muted` `#52655C` |
| Grid | `line` `#E3EAE6`, 1 px |

Maksimal **tiga seri** dalam satu grafik. Jika butuh lebih, pecah menjadi dua grafik.

### 11.2 Aturan

- Grafik batang untuk 14 hari penjualan; lebar batang 60% jarak, radius atas 4 px.
- Sumbu Y mulai dari nol; jangan memotong sumbu untuk membuat perbedaan terlihat dramatis.
- Label sumbu 11 px; nilai penuh di tooltip, bukan di setiap batang.
- Tanpa gradien, tanpa bayangan batang, tanpa animasi tumbuh saat memuat.
- Legenda hanya jika lebih dari satu seri, di atas grafik, teks 12 px dengan kotak 8 px.
- Keadaan kosong: area grafik diganti pesan, bukan grafik kosong dengan sumbu.
- Warna tidak boleh menjadi satu-satunya pembeda seri; gunakan pola atau label langsung.

---

## 12. Gerak

| Kejadian | Durasi | Easing | Properti |
|---|---|---|---|
| Hover tombol/baris | 120 ms | standard | `background-color`, `border-color` |
| Buka dialog | 180 ms | out | `opacity`, `transform: scale(.98 → 1)` |
| Buka drawer | 240 ms | out | `transform: translateX(16px → 0)`, `opacity` |
| Tutup dialog/drawer | 120 ms | standard | `opacity` |
| Baris baru ditambahkan | 600 ms | standard | latar `mint-wash` → transparan |
| Angka total berubah | 180 ms | standard | `color` berkedip ke `primary-deep` lalu kembali |
| Toast masuk | 180 ms | out | `translateY(8px → 0)`, `opacity` |
| Skeleton | 1600 ms | linear, infinite | `opacity .5 → 1` |

Larangan:

- Tidak ada animasi masuk berurutan (stagger) pada tabel atau kartu.
- Tidak ada parallax, spring, bounce, atau animasi lebih dari 300 ms.
- Tidak ada animasi pada angka yang menghitung naik (count-up).
- Semua gerak dihormati `prefers-reduced-motion`.

Alasan: aplikasi ini dipakai ratusan kali sehari. Animasi yang menyenangkan pada kunjungan pertama menjadi gangguan pada kunjungan keseratus.

---

## 13. Aksesibilitas

Target **WCAG 2.1 AA**, diuji dengan keyboard dan pembaca layar, bukan hanya axe.

| Area | Aturan |
|---|---|
| Kontras | Teks normal ≥ 4,5:1; teks besar ≥ 3:1; komponen & fokus ≥ 3:1 |
| Fokus | Selalu terlihat: cincin 2 px `primary-strong`, offset 2 px; di sidebar cincin `mint` |
| Keyboard | Semua aksi dapat dicapai; urutan logis; tidak ada focus trap kecuali dialog |
| Target | Minimum 40×40 px; 44×44 di tablet dan ponsel; jarak antar-target ≥ 8 px |
| Form | Label terhubung `for`/`id`; galat `aria-describedby`; `aria-invalid`; ringkasan galat di atas form jika > 3 |
| Tabel | `<th scope="col">`; caption tersembunyi; tombol sort mengumumkan keadaan |
| Dialog | `role="dialog"`, `aria-modal`, judul via `aria-labelledby`, fokus awal ke field pertama |
| Toast | `role="status"` untuk info, `role="alert"` untuk galat |
| Total berubah | `aria-live="polite"` pada ringkasan; jangan `assertive` |
| Ikon | Dekoratif `aria-hidden`; fungsional punya `aria-label` |
| Warna | Tidak pernah satu-satunya pembawa makna |
| Zoom | 200% tanpa kehilangan konten atau fungsi; tidak ada `user-scalable=no` |
| Bahasa | `<html lang="id">`; istilah asing diberi `lang="en"` bila perlu |
| Gerak | `prefers-reduced-motion` mematikan transisi |

Uji wajib setiap rilis: Tab melalui layar kasir sampai bayar, satu nota dengan pembaca layar, dan pemeriksaan kontras pada semua lencana.

---

## 14. Bahasa & nada

### 14.1 Suara

- **Anda**, bukan "kamu" atau "user".
- Kalimat perintah singkat: "Pilih pelanggan", bukan "Silakan pilih pelanggan terlebih dahulu".
- Sebut benda dengan namanya: "nota", "barang", "rekening", "Dana Pembinaan". Jangan "transaksi" jika yang dimaksud "nota".
- Hindari kata teknis: "server", "database", "payload", "error", "validasi". Kecuali ID kejadian di galat sistem.
- Jangan menyalahkan pengguna. "Stok tidak cukup" bukan "Anda salah memasukkan qty".
- Jangan bercanda. Tidak ada "Ups!", "Yay!", atau emoji.

### 14.2 Pola pesan

| Konteks | Tulis | Jangan tulis |
|---|---|---|
| Judul halaman | "Produk & harga" | "Manajemen Produk" |
| Tombol utama | "Simpan nota" | "Submit" |
| Tombol batal | "Batal" | "Cancel" |
| Konfirmasi | "Batalkan nota?" | "Apakah Anda yakin?" |
| Sukses | "Nota TBN/202612/0031 tersimpan." | "Berhasil!" |
| Galat field | "Kecamatan wajib dipilih." | "Field tidak valid." |
| Galat sistem | "Transaksi gagal disimpan. Stok tidak berubah." | "Terjadi kesalahan." |
| Stok kurang | "Stok tidak cukup. Tersisa 3 eks." | "Stok tidak tersedia." |
| Harga kosong | "Harga LEMBAGA belum diisi untuk Tilawati 2." | "Harga tidak ditemukan." |
| Kosong | "Belum ada transaksi hari ini." | "Data tidak ada." |
| Konfirmasi destruktif | "Stok 350 eks akan dikembalikan. Nomor nota tidak dapat dipakai ulang." | "Tindakan ini tidak dapat dibatalkan." |
| Petunjuk | "Scan barcode atau tekan F2 untuk mencari." | "Gunakan fitur pencarian." |

### 14.3 Format

| Jenis | Format | Contoh |
|---|---|---|
| Tanggal | `dd/mm/yyyy` | `07/12/2026` |
| Tanggal panjang | `d MMMM yyyy` | `7 Desember 2026` |
| Waktu | 24 jam | `14:22` |
| Uang | `Rp` + titik | `Rp7.618.968` |
| Persen | koma desimal | `16,4%` |
| Qty | titik ribuan | `2.000 eks` |
| Nomor nota | prefix/tahunbulan/urut | `TBN/202612/0031` |
| Rentang | en dash tanpa spasi | `01/12/2026–07/12/2026` |

Nama bulan dalam bahasa Indonesia: Januari, Februari, Maret, April, Mei, Juni, Juli, Agustus, September, Oktober, November, Desember. Jangan disingkat di judul; boleh `Des` di filter sempit.

---

## 15. Desain cetak

Cetak bukan tangkapan layar. Dokumen cetak punya aturan sendiri, tetapi memakai warna dan huruf yang sama.

### 15.1 Faktur A4 / A5

| Atribut | A4 | A5 |
|---|---|---|
| Ukuran | 210×297 mm | 148×210 mm |
| Margin | 15 mm | 12 mm |
| Font isi | 9,5 pt | 8,5 pt |
| Judul | Instrument Serif 18 pt | 14 pt |
| Nama barang | 9,5 pt | 8,5 pt |
| Baris tabel | 7 mm | 6 mm |
| Kop | Logo 18 mm + nama badan 11 pt bold | Logo 14 mm + nama 9 pt |
| Warna | Teks ink; garis `#CBD8D1`; aksen `primary-deep` | Sama |

Aturan:

- Cetak hitam-putih harus tetap terbaca. Jangan mengandalkan warna untuk membedakan kolom.
- Garis tabel 0,5 pt. Header tabel latar `#F1F5F3` (tetap terbaca saat dicetak grayscale).
- Total dan Dana Pembinaan ditebalkan; Dana Pembinaan tidak pernah dicetak sebagai barang.
- Nomor halaman "1/2" di kanan bawah jika lebih dari satu halaman.
- Label "SALINAN" diagonal 45°, 48 pt, opasitas 8%, hanya pada cetak ulang.
- Area tanda tangan 3 kolom: Penerima, Kasir, Hormat kami. Tinggi 20 mm.
- Footer: "Terima kasih" + kontak + catatan retur.
- Jangan mencetak sidebar, tombol, atau filter.

### 15.2 Struk thermal

| Atribut | 58 mm | 80 mm |
|---|---|---|
| Lebar karakter | 32 | 48 |
| Font | 9 pt monospace-friendly sans | 10 pt |
| Margin | 2 mm | 3 mm |
| Nama barang | Maks. 2 baris, elipsis | Maks. 2 baris |
| Total | 12 pt bold, tidak boleh terpotong | 12 pt bold |

- Gunakan `font-variant-numeric: tabular-nums`; printer thermal tidak merender font web, jadi sediakan fallback `monospace` untuk struk.
- Jangan memakai logo berwarna di struk; gunakan teks nama cabang (`TILAWATI CABANG TUBAN`, `Jl. Samosir DD7, Tuban`, `0813-3072-1658`).
- Baris "Dana Pembinaan" wajib ada jika > 0, meskipun harus mengorbankan catatan kaki.
- Tidak ada harga modal, laba, atau fee RPQ di struk.

### 15.3 Laporan cetak

- A4 landscape, margin 12 mm, font 8 pt, header periode di setiap halaman.
- Kolom angka rata kanan; total di akhir dengan garis atas.
- Nama file: `laba-kotor_2026-12-01_2026-12-07.xlsx`.
- Footer: "Dicetak 07/12/2026 14:25 oleh Bagus · Tilawati POS".

### 15.4 Laporan keuangan & pembagian triwulan

- A4 portrait, margin 15 mm, font 9 pt.
- Blok atas: omzet neto, HPP, laba kotor, pengeluaran, laba bersih — tiap baris rata kanan, total tebal.
- Tabel pembagian di bawahnya: Nama, Lembar, Porsi, Hak, Status, Tanggal bayar. Footer total 32 lembar / 100% / laba bersih.
- Baris penyeimbang pembulatan diberi catatan kaki "(termasuk penyesuaian pembulatan)" saat nilai ≠ 0.
- Kop & footer sama dengan faktur; label "LAPORAN KEUANGAN & PEMBAGIAN HASIL — 2026-Q4".
- Jangan mencetak ID internal atau data selain yang dibutuhkan pemilik.

---

## 16. Anti-slop

Bagian ini adalah daftar hal yang **dilarang** meskipun terlihat "modern" di template.

### 16.1 Jangan

- Gradien pada tombol, kartu, sidebar, atau teks.
- Glassmorphism, blur latar, border putih transparan.
- Ungu, indigo, atau biru default Tailwind sebagai warna aksi.
- Emas sebagai warna teks kecil di atas putih (gagal kontras dan terlihat murah).
- Bayangan pada setiap kartu; bayangan besar dan lembut tanpa garis.
- Sudut sangat bulat (`rounded-3xl`) pada tabel, input, atau tombol.
- Hero besar, ilustrasi 3D, maskot, atau ikon isometrik.
- Emoji di label, tombol, atau notifikasi.
- Animasi count-up, parallax, marquee, atau loading spinner penuh layar.
- Placeholder sebagai satu-satunya label.
- Teks abu-abu `#9CA3AF` untuk teks penting.
- Tabel zebra dengan dua warna latar kuat.
- Tombol "OK"/"Cancel" tanpa konteks.
- Dashboard berisi 8 kartu metrik tanpa hierarki.
- Menu dengan lebih dari 8 item tingkat atas.
- Dark mode di MVP (lihat §16.3).
- Data palsu di produksi demi "mengisi layar".
- Warna tier yang memenuhi seluruh baris tabel.
- Ikon berbeda gaya dalam satu layar.

### 16.2 Lakukan

- Satu aksi utama berwarna penuh per layar.
- Garis 1 px sebagai pemisah utama, bukan bayangan.
- Angka rata kanan dan tabular di semua tabel.
- Label kecil di atas nilai besar pada kartu metrik.
- Ruang kosong yang disengaja di sekitar total dan aksi bayar.
- Status berupa teks + warna.
- Pesan galat yang menyebut angka dan tindakan.
- Cetak yang lebih rapi daripada layar, bukan sekadar hasil `Ctrl+P`.

### 16.3 Mengapa hanya mode terang

Aplikasi dipakai di ruang konter yang terang, sering bersama pembeli yang melihat layar. Mode gelap menurunkan keterbacaan dokumen, menyulitkan pencetakan WYSIWYG, dan menambah beban pengujian kontras pada 60+ komponen tanpa manfaat operasional. Sidebar tetap gelap karena itu adalah pembeda wilayah navigasi, bukan tema.

Mode gelap dapat dipertimbangkan di P2 hanya jika ada permintaan nyata dan uji kontras penuh.

---

## 17. Pemeriksaan kualitas

Sebelum sebuah layar dianggap selesai, jawab semua dengan "ya":

1. Apakah hanya ada **satu** tombol Primary?
2. Apakah semua nominal memakai `tabular-nums` dan rata kanan?
3. Apakah setiap status punya teks, bukan hanya warna?
4. Apakah semua teks lulus kontras AA pada latar sebenarnya?
5. Apakah fokus keyboard terlihat di setiap elemen interaktif?
6. Apakah form punya label di atas field dan galat di bawah field?
7. Apakah keadaan kosong, memuat, dan galat sudah dirancang?
8. Apakah tabel tetap terbaca pada 1366 px tanpa memotong kolom penting, dan apakah layar Pengurus di ponsel (360–430 px) terbaca tanpa gulir horizontal?
9. Apakah dialog dapat ditutup dengan `Esc` dan mengembalikan fokus?
10. Apakah halaman cetak menyembunyikan navigasi dan mempertahankan total?
11. Apakah tidak ada warna atau ukuran di luar token?
12. Apakah teks memakai "Anda" dan tidak ada istilah teknis?

Jika ada satu "tidak", layar belum selesai.

---

## 18. Pemetaan ke implementasi

| Token / pola | File |
|---|---|
| Token warna, huruf, radius, bayangan | `app/globals.css` (`@theme`) |
| Komponen dasar | `components/ui/*` (button, input, select, table, dialog, toast) |
| Kerangka aplikasi | `components/layout/app-shell.tsx`, `sidebar.tsx`, `topbar.tsx` |
| Pola domain | `components/domain/*` (price-tier-badge, cart-line, money-summary, stock-indicator) |
| Dokumen cetak | `components/print/*` + `app/(print)/faktur/[id]/page.tsx` |
| Grafik | `components/charts/*` dengan warna dari token |

Aturan kontribusi: komponen baru wajib memakai token; jika butuh token baru, buka PR ke dokumen ini lebih dulu. Tidak ada `style={{ color: '#...' }}` di komponen.

---

*Dokumen ini hidup. Setiap komponen baru atau pengecualian visual harus tercatat di sini agar aplikasi tidak perlahan kembali menjadi kumpulan template.*
