# Product Requirements Document (PRD)
## Tilawati POS — Sistem Penjualan & Distribusi Cabang

| | |
|---|---|
| Versi | 1.2 |
| Status | Draf untuk persetujuan |
| Tanggal | 9 Desember 2026 |
| Pemilik produk | Pengurus / Direktur Tilawati |
| Pengguna utama | Admin Cabang, Kasir, Pengurus, Pemilik Saham |
| Cabang pilot | **Tilawati Tuban** — Jl. Samosir DD7, Perum Mondokan Santoso, Tuban · 0813-3072-1658 |
| Dokumen terkait | `plan.md`, `wireframes.md`, `design_system.md`, `rencana-pemilik-saham-dan-kas.md` |
| Sumber kebutuhan | Kuesioner POS Tilawati (25 pertanyaan), Daftar Harga Cabang/RPQ per Juni 2026, `pembagian saham.jpeg`, `cabang tuban.png` |
| Revisi 1.1 | 7 Des 2026 — Cabang Tuban, Cloudflare Pages, Pengurus mobile-first |
| Revisi 1.2 | 9 Des 2026 — Pemilik Saham, Pengeluaran & Buku Kas, pembagian laba bersih per triwulan |

---

## 1. Ringkasan produk

**Tilawati POS** adalah aplikasi web internal untuk **Cabang Tilawati Tuban** yang mencatat penjualan buku, alat peraga, seragam, lisensi digital, dan administrasi penataran; mengelola stok dari Pusat; menghitung harga sesuai jenis pembeli; serta menghasilkan faktur, rekap rekening, laba kotor, Dana Pembinaan, dan hak fee RPQ. Aplikasi ini **bukan** sistem untuk Pusat.

**Visi:** satu transaksi kasir yang sederhana menghasilkan seluruh catatan bisnis—nota, stok, kas, laba, dan bagi hasil—tanpa rekap ulang di Excel.

**Pengguna:** Kasir dan Admin bekerja dari laptop di konter; **Pengurus dan Pemilik Saham bekerja terutama dari ponsel**, sehingga dashboard, laporan, dan detail nota harus benar-benar nyaman di layar 360–430 px.

**Yang secara sengaja tidak dilakukan:** akuntansi penuh, toko online, portal RPQ, aplikasi mobile native, dan pengelolaan jual-beli saham (lihat §7).

---

## 2. Latar belakang & masalah

Cabang menjual dengan empat tingkat harga yang tercantum dalam satu sheet: HET untuk eceran, harga Cabang sebagai modal, harga RPQ untuk kecamatan, dan harga Lembaga untuk TPQ/sekolah. Di atas harga tersebut terdapat diskon kuantitas per item dan Dana Pembinaan 3–5% (atau nominal). Pembeli dapat membayar tunai atau transfer ke tiga rekening bank. RPQ di kecamatan menerima fee 5% ketika Lembaga di wilayahnya membeli langsung ke Cabang.

Pola ini menghasilkan masalah operasional:

1. **Kasir harus mengingat tier.** Salah pilih tier berarti harga salah dan margin hilang.
2. **Diskon dihitung manual.** Ambang kuantitas berbeda per item dan formatnya campur (persen, desimal, nominal).
3. **Dana Pembinaan mudah terlupa** karena berada di kolom terpisah.
4. **Kartu stok kertas tidak selalu cocok** dengan penjualan.
5. **Fee RPQ dihitung ulang** setiap rekap, rawan salah kecamatan.
6. **Laporan laba kotor tidak tersedia** tanpa menggabungkan harga jual dan modal per baris.
7. **Bukti transaksi tidak seragam** (nota A4, struk, tulisan tangan).
8. **Pengeluaran tidak tercatat** sehingga laba bersih tidak dapat dihitung.
9. **Pembagian untung ke 6 pemilik saham dihitung manual**, rawan salah dan tidak dapat diperiksa ulang.
10. **Pemilik tidak punya akses langsung** ke angka haknya; harus meminta rekap ke Admin.

Volume hanya 10–20 nota per bulan, sehingga nilai produk terletak pada **ketepatan dan ketertelusuran**, bukan kecepatan ekstrem.

---

## 3. Tujuan & non-tujuan

### 3.1 Tujuan (outcome)

| # | Outcome | Indikator |
|---|---|---|
| O-1 | Semua penjualan tercatat sekali dan benar | 100% nota ada di sistem; 0 duplikasi nomor |
| O-2 | Harga & diskon otomatis sesuai tier | 0 koreksi harga setelah nota terbit |
| O-3 | Stok dapat dipertanggungjawabkan | Selisih opname ≤ 1% per bulan |
| O-4 | Kas dan bank terekonsiliasi | 100% transfer memiliki rekening; rekap cocok dengan mutasi |
| O-5 | Bagi hasil RPQ transparan | Rekap fee per kecamatan dalam < 1 menit |
| O-6 | Pengurus dapat membaca bisnis tanpa Excel | 6 laporan inti tersedia & dapat diekspor |
| O-7 | Laba bersih terhitung dari pencatatan nyata | Laba bersih triwulan = laba kotor − seluruh pengeluaran posted; tabel buku kas cocok dengan mutasi bank |
| O-8 | Pembagian untung transparan & tepat | Σ hak 6 pemilik = laba bersih eksak (0 selisih); tiap pemilik melihat & tahu status pembayarannya |

### 3.2 Non-tujuan (MVP)

- Menggantikan pembukuan/akuntansi resmi.
- Menjual langsung ke konsumen online.
- Memberi akun login kepada 20 RPQ.
- Mengelola piutang tempo (kecuali diputuskan lain).
- Bekerja tanpa koneksi internet.
- Pengelolaan modal & jual-beli saham (transfer antar-pemilik, penerbitan saham baru).

---

## 4. Pengguna & peran

### 4.1 Persona

**Bagus — Admin Cabang.** Mengelola harga, stok, pengguna, dan laporan. Nyaman dengan Excel. Kebutuhannya: sekali input, semua rekap ikut; bisa memperbaiki kesalahan tanpa merusak jejak. Kekhawatirannya: data harga tidak lengkap dan stok awal tidak cocok.

**Kasir — pegawai pelayan toko.** Melayani pembeli eceran, RPQ, dan Lembaga di konter. Menggunakan scanner barcode dan printer. Kebutuhannya: layar cepat, harga otomatis, tombol besar, pesan galat yang menjelaskan tindakan. Kekhawatirannya: harus menghafal tier dan aturan diskon.

**Pengurus/Direktur.** Memantau penjualan kitab, laba kotor, Dana Pembinaan, dan fee RPQ. Kebutuhannya: angka yang dapat dipercaya, filter periode, ekspor. Kekhawatirannya: laporan terlambat dan selisih antar-rekap.

**Pemilik Saham.** Memegang lembar saham Cabang (10 atau 3 lembar dari 32). Melihat dari ponsel berapa haknya pada triwulan berjalan/terakhir, dari laba bersih yang mana angka itu berasal, dan apakah sudah dibayar. Kebutuhannya: transparansi penuh (tabel 6 pemilik, terbuka) dan kepercayaan bahwa pembagiannya proporsional. Kekhawatirannya: angka yang tidak jelas asalnya dan pembagian yang terlambat. Catatan: satu orang dapat berperan ganda (mis. **Bagus AR** — pemilik 10 lembar sekaligus Admin Cabang), memakai **akun/peran terpisah**.

### 4.2 Matriks hak akses

| Modul / aksi | Kasir | Admin | Pengurus | Pemilik Saham | Vendor |
|---|---|---|---|---|---|
| Dashboard | Ringkas | Penuh | Penuh (baca) | Ringkas (laba & porsi) | Teknis |
| Kasir & buat nota | Ya | Ya | Tidak | Tidak | Tidak |
| Lihat faktur | Nota sendiri | Semua | Semua | Tidak | Tidak |
| Cetak / kirim WhatsApp | Ya | Ya | Ya | Tidak | Tidak |
| Batalkan nota | Tidak | Ya (hari sama) | Tidak | Tidak | Tidak |
| Retur penjualan | Tidak | Ya | Tidak | Tidak | Tidak |
| Produk & harga — lihat | Ya | Ya | Ya | Tidak | Ya |
| Produk & harga — ubah | Tidak | Ya | Tidak | Tidak | Tidak |
| Stok masuk / opname | Lihat | Ya | Lihat | Tidak | Tidak |
| Pelanggan | Lihat + tambah | Penuh | Lihat | Tidak | Tidak |
| Fee RPQ | Tidak | Ya | Lihat | Tidak | Tidak |
| Pengeluaran & Buku Kas — lihat | Tidak | Ya | Ya | Ya (ringkas) | Tidak |
| Pengeluaran — catat / void | Tidak | Ya | Tidak | Tidak | Tidak |
| Laporan | Harian sendiri | Semua | Semua + ekspor | Laba rugi & pembagian | Tidak |
| Tabel pemilik saham | Tidak | Ya | Ya | **Ya (terbuka)** | Tidak |
| Tutup periode & hitung pembagian | Tidak | Ya | Tidak | Tidak | Tidak |
| Tandai pembagian dibayar | Tidak | Ya | Tidak | Tidak | Tidak |
| Pengguna & pengaturan | Tidak | Ya | Lihat | Tidak | Ya |
| Audit log | Tidak | Ya | Ya | Tidak | Ya |

Aturan tambahan:

- Kasir tidak dapat melihat harga modal (`CABANG`) atau laba.
- Pengurus tidak dapat mengubah transaksi; hanya membaca dan mengekspor.
- **Pemilik Saham** hanya membaca: dashboard hak, laba rugi periode, tabel semua pemilik, dan status pembayaran. Tidak dapat mencatat atau mengubah uang.
- **Pemilik saham yang juga Admin/Pengurus memakai akun & peran terpisah**; hak tidak digabung otomatis dalam satu sesi.
- Vendor tidak dapat membuat atau mengubah transaksi bisnis; hanya pemeliharaan dan audit.
- Perubahan peran dicatat di audit log.

### 4.3 Kebutuhan akses

- Login email + kata sandi; tanpa login sosial.
- Satu akun per orang; akun bersama dilarang.
- Sesi 8 jam, idle 30 menit, logout manual.
- Reset kata sandi oleh Admin (tautan sekali pakai 60 menit).
- Pemilik Saham mendapat akun sendiri; akun ganda (pemilik + Admin) dipisah agar hak tidak tercampur.

---

## 5. Istilah

| Istilah | Definisi |
|---|---|
| **HET** | Harga eceran tertinggi untuk pembeli umum |
| **Cabang (modal)** | Harga pokok Cabang; dasar perhitungan laba kotor; tidak ditampilkan ke kasir |
| **RPQ** | Ranting/Pengurus Kecamatan; pembeli tier RPQ dan penerima fee |
| **Lembaga** | TPQ, madrasah, sekolah, atau instansi pembeli tier Lembaga |
| **Eks** | Satuan exemplar untuk buku |
| **Tambahan Diskon** | Diskon per baris jika kuantitas melewati ambang tertentu |
| **Dana Pembinaan** | Pungutan 3–5% atau nominal per item, ditagih sebagai baris terpisah |
| **Kartu Stok** | Riwayat mutasi: tanggal, keterangan, masuk, keluar, sisa |
| **Fee RPQ** | 5% dari subtotal Lembaga untuk RPQ di kecamatan pembeli |
| **Laba kotor** | Omzet neto − HPP; belum memotong pengeluaran |
| **Pengeluaran** | Belanja operasional cabang: gaji, listrik, transport, pembelian dari Pusat, setoran Dana Pembinaan, fee RPQ, dll. |
| **Buku Kas** | Catatan seluruh pemasukan & pengeluaran per metode/rekening; saldo = pemasukan − pengeluaran |
| **Laba bersih** | Laba kotor − total pengeluaran posted pada periode; dasar pembagian untung |
| **Pemilik Saham** | Pemegang lembar saham cabang; menerima bagian laba bersih sesuai porsi |
| **Lembar & Porsi** | 32 lembar total; porsi = lembar ÷ 32. Nurokhim 10, Bagus 10, Saiful/Mubin/Fathoni/Mustaghfiroh 3 |
| **Periode pembagian** | Triwulan: Q1 Jan–Mar, Q2 Apr–Jun, Q3 Jul–Sep, Q4 Okt–Des |
| **Pembagian (distribusi)** | Nominal hak tiap pemilik untuk satu periode, dari laba bersih |
| **Snapshot** | Salinan harga, modal, dan aturan pada saat nota dibuat |

---

## 6. Alur bisnis

### 6.1 Penjualan eceran (umum)

```text
Pembeli datang → kasir buka Kasir → scan/cari barang → qty
→ sistem pakai HET → diskon qty (jika ada) → kasir konfirmasi
→ bayar tunai/transfer → nota terbit → stok berkurang → cetak struk/faktur
```

### 6.2 Penjualan ke RPQ

```text
Kasir pilih pelanggan "RPQ Kecamatan X" → tier RPQ otomatis
→ tambah barang → diskon qty (jika ada) → bayar (umumnya tunai)
→ nota terbit → stok berkurang → tanpa fee RPQ
```

### 6.3 Penjualan ke Lembaga (dengan atau tanpa RPQ)

```text
Kasir pilih Lembaga → sistem membaca kecamatan & RPQ aktif
→ tier LEMBAGA → diskon qty → Dana Pembinaan baris terpisah
→ pembayaran → nota terbit → fee RPQ 5% dicatat (jika ada RPQ)
→ stok berkurang
```

Dua varian yang harus ditangani sama:

- Lembaga membeli melalui RPQ → Cabang mencatat penjualan; fee tetap menjadi hak RPQ.
- Lembaga membeli langsung ke Cabang karena kecamatannya belum punya RPQ → tanpa fee.
- Lembaga di kecamatan yang **sudah** punya RPQ membeli langsung → tetap harga Lembaga dan RPQ tetap mendapat fee 5%.

### 6.4 Penerimaan barang dari Pusat

```text
Admin buka Stok → Penerimaan → pilih Pusat sebagai asal
→ tambah barang + qty + harga beli (default harga CABANG)
→ simpan → stok bertambah → kartu stok mencatat IN_PURCHASE
```

### 6.5 Opname

```text
Admin buka Stok → Opname → sistem menampilkan stok sistem
→ admin menghitung fisik → input qty fisik → sistem hitung selisih
→ konfirmasi → penyesuaian tercatat dengan alasan → kartu stok diperbarui
```

### 6.6 Retur

```text
Admin buka nota → Retur → pilih item & qty (≤ sisa yang belum diretur)
→ pilih kondisi: layak jual / rusak → pilih pengembalian dana
→ simpan → stok masuk (layak jual) atau stok rusak → dana & fee dikoreksi proporsional
```

### 6.7 Administrasi penataran/sertifikasi

```text
Kasir pilih produk jasa "Pendaftaran Penataran" → qty peserta
→ isi nama peserta/lembaga di catatan → bayar → nota terbit
→ tanpa mutasi stok
```

### 6.8 Pengeluaran & Buku Kas

```text
Admin buka Pengeluaran → [ + Catat pengeluaran ]
→ tanggal, kategori, keterangan, nominal, metode/rekening, bukti (opsional)
→ simpan sebagai draf → posting (mengurangi laba bersih periode)
→ buku kas menampilkan pemasukan (penjualan) − pengeluaran per rekening
→ salah? void dengan alasan; tidak ada hapus permanen
```

### 6.9 Penutupan triwulan & pembagian keuntungan

```text
Admin/Pengurus buka Keuntungan → pilih periode (mis. 2026-Q4)
→ sistem menampilkan: omzet neto, HPP, pengeluaran, = laba bersih
→ [ Tutup periode ] → hitung hak 6 pemilik menurut porsi lembar
→ status "dihitung"; Σ hak = laba bersih eksak
→ pemilik melihat di "Keuntungan Saya" (tabel terbuka)
→ Admin menandai "dibayar" per pemilik (tanggal, metode, catatan)
→ audit: period.closed, distribution.paid
```

---

## 7. Ruang lingkup rilis

| Prioritas | Isi | Rilis |
|---|---|---|
| **P0** | Auth & peran, dashboard, produk & 4 tier harga, diskon qty, Dana Pembinaan, pelanggan & wilayah, kasir & barcode, pembayaran tunai/transfer + rekening, faktur A4/A5/thermal, WhatsApp, stok (masuk, kartu, opname, retur), fee RPQ, 6 laporan, pengaturan, audit, impor, **pengeluaran & buku kas, keuntungan/pembagian saham (triwulan)** | MVP |
| **P1** | Piutang/tempo, split payment, WhatsApp API + PDF otomatis, label barcode, data peserta penataran, QRIS, tren dashboard, transfer antar cabang, multi-cabang | 4–8 minggu setelah stabil |
| **P2** | Akuntansi, e-commerce, aplikasi native, portal RPQ, mode offline, jual-beli/transfer saham | Belum dijadwalkan |

Detail alasan dan asumsi ada di `plan.md` §3.

---

## 8. Kebutuhan fungsional

Format acceptance criteria: **AC-xx.n** harus dapat diuji tanpa menebak. Prioritas P0 kecuali ditandai.

### FR-01 Autentikasi & sesi

**User stories**

- US-01.1 Sebagai pengguna, saya dapat masuk dengan email dan kata sandi agar hanya orang berwenang yang mengakses data.
- US-01.2 Sebagai Admin, saya dapat menonaktifkan akun agar kasir yang berhenti tidak lagi masuk.
- US-01.3 Sebagai pengguna, saya dapat mengubah kata sandi sendiri.

**Kebutuhan**

- Hash Argon2id; kata sandi minimal 10 karakter, kombinasi huruf & angka.
- Kunci sementara 15 menit setelah 5 kegagalan dalam 15 menit.
- Redirect setelah login sesuai peran: Kasir → Kasir; Admin → Dashboard; Pengurus → Dashboard; Pemilik Saham → Keuntungan Saya.
- Sesi kedaluwarsa menampilkan dialog "Sesi berakhir. Masuk kembali." tanpa kehilangan draft keranjang.
- Logout menghapus sesi server, bukan hanya cookie.

**AC**

- AC-01.1 Login salah 5× menampilkan pesan "Terlalu banyak percobaan. Coba lagi dalam 15 menit."
- AC-01.2 Akun nonaktif ditolak dengan pesan umum, tanpa membocorkan apakah email terdaftar.
- AC-01.3 Pengguna role Kasir tidak dapat membuka URL laporan; server mengembalikan 403.
- AC-01.5 Pengguna role Pemilik Saham tidak dapat membuka Kasir, Pengeluaran, atau menandai pembayaran; server mengembalikan 403.
- AC-01.4 Setelah 30 menit idle, aksi berikutnya meminta login ulang.

---

### FR-02 Dashboard

**User stories**

- US-02.1 Sebagai Pengurus, saya melihat kondisi penjualan hari ini dan bulan ini dalam satu layar.
- US-02.2 Sebagai Admin, saya melihat barang yang perlu segera dipesan ulang.

**Konten**

| Blok | Isi | Sumber |
|---|---|---|
| Kartu atas | Penjualan hari ini (total nota & nilai), laba kotor bulan ini, Dana Pembinaan bulan ini, fee RPQ belum diserahkan | Laporan yang sama |
| Ringkasan keuangan | Laba bersih triwulan berjalan, pengeluaran bulan ini, saldo kas/bank | Buku kas & periode |
| Perlu perhatian | Stok ≤ minimum, harga tier kosong, nota belum dicetak, periode triwulan siap ditutup | Query operasional |
| Grafik | Penjualan 14 hari terakhir (batang) | Nota issued |
| Daftar | 5 nota terakhir, 5 produk terlaris 30 hari | — |

**AC**

- AC-02.1 Angka kartu harus identik dengan laporan periode yang sama (tidak ada rumus terpisah).
- AC-02.2 Grafik menampilkan keadaan kosong "Belum ada penjualan pada periode ini."
- AC-02.3 Data mengikuti cabang pengguna; Pengurus melihat cabang pilot.
- AC-02.4 Tidak menampilkan data keuangan kepada Kasir selain ringkasan transaksi miliknya.
- AC-02.5 Pemilik Saham melihat dashboard ringkas: laba bersih periode, haknya, dan tautan "Keuntungan Saya"; tidak melihat data operasional lain.

---

### FR-03 Master produk & daftar harga

**User stories**

- US-03.1 Sebagai Admin, saya dapat menambah produk baru (termasuk meja mengaji/alat peraga lain) dengan panduan agar katalog tidak terbatas pada 67 item.
- US-03.2 Sebagai Admin, saya dapat menetapkan empat harga dan aturan diskon per produk.
- US-03.3 Sebagai Admin, saya dapat mengubah harga tanpa merusak nota lama.
- US-03.4 Sebagai Kasir, saya dapat mencari produk dengan nama, SKU, atau barcode.

**Field produk**

| Field | Wajib | Aturan |
|---|---|---|
| Kode/SKU | Ya | Unik; huruf, angka, tanda hubung |
| Barcode | Tidak | Unik jika diisi; dapat sama dengan SKU |
| Nama | Ya | 3–120 karakter |
| Kategori | Ya | Buku, Alat Peraga, Seragam, Lisensi, Jasa, Lainnya |
| Satuan | Ya | eks, pcs, set, paket, orang |
| Tipe | Ya | `barang` (stok), `jasa` (tanpa stok), `non-stok` (tanpa saldo) |
| Stok minimum | Tidak | Default 5; hanya untuk `barang` |
| Status | Ya | Aktif / Nonaktif |
| Deskripsi | Tidak | Untuk panduan kasir |

**Harga**

- Tier: `HET`, `RPQ`, `LEMBAGA`, `CABANG` (modal).
- Satu harga aktif per produk per tier per tanggal.
- Perubahan harga membuat versi baru dengan `effective_from`; versi lama ditutup, tidak dihapus.
- Harga kosong diperbolehkan; produk tidak dapat dijual pada tier tersebut sampai diisi.
- Riwayat harga dapat dilihat Admin, tidak dapat diedit setelah dipakai nota.
- **Naik harga mandiri:** Admin dapat menaikkan/menurunkan harga kapan saja tanpa bantuan developer, cukup dari layar W-08. Pada dialog simpan, Admin memilih *berlaku mulai* (hari ini atau tanggal tertentu) dan melihat **pratinjau dampak**: harga lama → baru per tier. Perubahan langsung berlaku untuk nota berikutnya; nota yang sudah terbit **tidak berubah** (snapshot). Tidak perlu mengubah kode.
- **Pembaruan massal (P1 opsional, tidak wajib MVP):** naikkan satu tier untuk banyak produk sekaligus dengan persen, mis. "HET semua kategori Buku +5%". Di MVP, harga diubah per produk atau lewat Impor Excel (FR-14) yang tidak menambah beban developer.

**Diskon kuantitas**

- Satu produk boleh punya beberapa aturan.
- Field: ambang qty, tipe nilai (`persen`/`nominal`), nilai, aktif.
- Aturan yang berlaku: qty **lebih besar dari** ambang (sesuai Excel `> 120`).
- Jika lebih dari satu aturan terpenuhi, pilih yang memberi diskon terbesar; aturan tidak dijumlahkan.
- Diskon nominal adalah potongan **per unit**, bukan total baris.

**Dana Pembinaan**

- Tipe: persen dari net baris atau nominal per unit.
- Default hanya dikenakan pada tier `LEMBAGA` (dapat diatur pada Pengaturan; cakupan pembeli perlu konfirmasi, lihat §15 no. 1).
- Ditampilkan sebagai baris positif terpisah di faktur.

**AC**

- AC-03.1 Menyimpan SKU duplikat menampilkan "Kode barang sudah dipakai: TLW-001".
- AC-03.2 Menjual produk pada tier tanpa harga diblokir: "Harga LEMBAGA untuk Tilawati 2 belum diisi."
- AC-03.3 Nota yang sudah terbit tetap memakai harga lama setelah harga diubah.
- AC-03.4 Pencarian 1.000 produk mengembalikan hasil < 300 ms (p95).
- AC-03.5 Menghapus produk yang sudah dipakai nota tidak diizinkan; gunakan nonaktif.
- AC-03.6 Tipe `jasa` dan `non-stok` tidak mengubah saldo stok.
- AC-03.7 Admin dapat menambah produk baru hanya dengan 4 field wajib (SKU, nama, kategori, satuan) dan harga HET.
- AC-03.8 Admin menaikkan harga HET Tilawati 1 dari Rp9.000 ke Rp9.500 dengan tanggal berlaku hari ini; kasir langsung melihat harga baru, sementara nota yang terbit kemarin tetap Rp9.000. Tidak ada perubahan kode.
- AC-03.9 Admin menambah produk baru (mis. "Meja Mengaji Lipat") yang tidak ada di Excel dan produk langsung dapat dijual di tier yang harganya sudah diisi.

---

### FR-04 Pelanggan, Lembaga & RPQ

**User stories**

- US-04.1 Sebagai Kasir, saya dapat memilih pelanggan agar tier harga dan fee otomatis benar.
- US-04.2 Sebagai Kasir, saya dapat menambah pelanggan baru saat transaksi tanpa meninggalkan keranjang.
- US-04.3 Sebagai Admin, saya dapat mengelola data 20 RPQ dan Lembaga per kecamatan.

**Field pelanggan**

| Field | Umum | Lembaga | RPQ |
|---|---|---|---|
| Nama | Ya | Ya | Ya |
| Jenis | umum | lembaga | rpq |
| Instansi | — | Ya | Ya |
| Telepon/WhatsApp | Tidak | Ya | Ya |
| Alamat | Tidak | Ya | Ya |
| Kecamatan | — | Ya | Ya |
| RPQ wilayah | — | Otomatis | — |
| Kontak person | — | Tidak | Ya |
| Tier harga | HET | LEMBAGA | RPQ |

**Aturan**

- Pelanggan umum tidak perlu didaftarkan; gunakan entri sistem "Umum".
- Kecamatan dipilih dari daftar tetap; 20 RPQ dipetakan satu kecamatan satu RPQ aktif.
- Lembaga otomatis terhubung ke RPQ aktif di kecamatannya.
- Perubahan data pelanggan tidak mengubah nota lama (snapshot).
- Pencegahan duplikat: peringatan jika nama+telepon sama.

**AC**

- AC-04.1 Memilih Lembaga menampilkan tier LEMBAGA dan baris "Fee RPQ 5% — Kec. Semanding (Rp 368.280)" pada ringkasan internal.
- AC-04.2 Memilih Lembaga di kecamatan tanpa RPQ tidak membuat fee.
- AC-04.3 Menambah pelanggan dari layar kasir mengembalikan kasir ke keranjang dengan pelanggan terpilih.
- AC-04.4 Mengubah tipe pelanggan pada keranjang memicu konfirmasi "Harga akan dihitung ulang. Lanjutkan?"

---

### FR-05 Kasir (POS)

**User stories**

- US-05.1 Sebagai Kasir, saya dapat memindai barcode dan barang langsung masuk keranjang.
- US-05.2 Sebagai Kasir, saya dapat mengubah qty, menghapus baris, dan menahan transaksi.
- US-05.3 Sebagai Kasir, saya dapat melihat stok tersedia sebelum menjual.
- US-05.4 Sebagai Kasir, saya tidak dapat menjual melebihi stok atau mengubah harga tier.

**Tata letak & interaksi**

- Tiga kolom: katalog/pencarian, keranjang, ringkasan pembayaran (desktop ≥ 1280 px).
- Fokus otomatis pada kolom scan saat layar dibuka dan setelah setiap barang ditambahkan.
- Scan Enter menambah 1 unit; jika barang sudah ada, qty bertambah.
- Scan ganda < 300 ms diabaikan untuk mencegah qty dobel dari scanner.
- Pencarian menampilkan nama, SKU, harga tier aktif, dan stok.
- Baris keranjang: nama, SKU, qty, harga satuan, diskon, subtotal.
- Tombol: `F2` cari, `F4` diskon, `F8` bayar, `Esc` tutup dialog, `Del` hapus baris.
- "Tahan transaksi" menyimpan draft di perangkat (maks. 10 draft, 8 jam).
- Draft dipulihkan setelah refresh atau sesi login ulang pada perangkat yang sama.

**Aturan**

- Qty bilangan bulat ≥ 1.
- Barang stok tidak boleh melebihi saldo; pesan menyebut sisa stok.
- Kasir tidak dapat mengubah harga satuan. Perubahan harga hanya Admin dengan alasan.
- Menghapus semua baris mengosongkan keranjang dan pelanggan.
- Menutup tab dengan keranjang terisi meminta konfirmasi browser.

**AC**

- AC-05.1 Scan barcode tidak dikenal menampilkan "Barang tidak ditemukan" + tombol "Cari manual" dan "Tambah produk" (Admin).
- AC-05.2 Menambah item memperbarui subtotal < 150 ms pada perangkat uji.
- AC-05.3 Qty melebihi stok menampilkan "Stok tidak cukup. Tersisa 3 eks." dan qty kembali ke nilai sah.
- AC-05.4 Draft bertahan setelah refresh dan hanya terlihat oleh pengguna di perangkat tersebut.
- AC-05.5 Menekan `F8` dengan keranjang kosong tidak membuka pembayaran.
- AC-05.6 Harga modal tidak pernah dikirim ke klien untuk role Kasir.

---

### FR-06 Diskon & Dana Pembinaan

**User stories**

- US-06.1 Sebagai Kasir, saya mendapat saran diskon otomatis saat qty melewati ambang.
- US-06.2 Sebagai Kasir, saya dapat menerapkan diskon tambahan dengan alasan.
- US-06.3 Sebagai Pengurus, saya dapat melihat Dana Pembinaan terpisah dari omzet.

**Perilaku**

- Saat qty berubah, sistem mengevaluasi aturan dan menampilkan lencana "Diskon 4% — qty > 120" pada baris.
- Kasir menekan "Terapkan" (atau diskon otomatis diterapkan jika Admin mengaktifkan auto-apply).
- Kasir dapat mengubah diskon menjadi lebih kecil/nol, tetapi tidak lebih besar dari saran, kecuali Admin.
- Diskon manual di luar aturan memerlukan alasan dan tercatat di audit.
- Dana Pembinaan otomatis dihitung per baris setelah diskon dan tampil sebagai baris ringkasan, bukan item keranjang.
- Dana Pembinaan tidak dapat diedit kasir; Admin dapat menonaktifkan per nota dengan alasan.
- Diskon tingkat nota (bukan per item) hanya untuk Admin.

**AC**

- AC-06.1 Qty tepat 120 pada aturan `> 120` tidak mendapat diskon; qty 121 mendapat 4%.
- AC-06.2 Jika dua aturan terpenuhi, hanya diskon terbesar yang dipakai.
- AC-06.3 Diskon 4% dari 150 × Rp39.900 menghasilkan potongan Rp239.400 dan net Rp5.745.600.
- AC-06.4 Dana Pembinaan 3% dari Rp5.745.600 menghasilkan Rp172.368 dan tidak mengubah subtotal barang.
- AC-06.5 Menghapus diskon mengembalikan total ke harga penuh dan menghitung ulang dana.

---

### FR-07 Pembayaran

**User stories**

- US-07.1 Sebagai Kasir, saya dapat menerima tunai dan menghitung kembalian.
- US-07.2 Sebagai Kasir, saya wajib memilih rekening tujuan untuk transfer agar rekap bank benar.
- US-07.3 Sebagai Admin, saya dapat menambah/menonaktifkan rekening.

**Aturan**

- Metode: `tunai`, `transfer`.
- Transfer wajib memilih rekening aktif (BRI, BSI, Mandiri, atau rekening baru).
- Nomor referensi transfer opsional, maksimal 50 karakter.
- Uang tunai harus ≥ total; kembalian = tunai − total.
- Tidak ada pembayaran sebagian di MVP (P1).
- Finalisasi bersifat atomik: nota, item, pembayaran, mutasi stok, fee, dan nomor faktur tersimpan bersama atau tidak sama sekali.
- Tombol bayar nonaktif selama proses; kunci idempotensi mencegah nota ganda.

**AC**

- AC-07.1 Transfer tanpa rekening menampilkan "Pilih rekening tujuan transfer."
- AC-07.2 Tunai Rp7.700.000 untuk total Rp7.618.968 menampilkan kembalian Rp81.032.
- AC-07.3 Klik ganda pada "Bayar" hanya menghasilkan satu nota.
- AC-07.4 Jika penyimpanan gagal, tidak ada stok berkurang dan kasir dapat mencoba lagi.
- AC-07.5 Pembayaran tunai tidak menambah saldo rekening bank; masuk ke kategori Tunai.

---

### FR-08 Faktur, cetak & WhatsApp

**User stories**

- US-08.1 Sebagai Kasir, saya dapat mencetak faktur A4 atau A5 sesuai kebutuhan pembeli.
- US-08.2 Sebagai Kasir, saya dapat mencetak struk thermal untuk pembeli eceran.
- US-08.3 Sebagai Kasir, saya dapat mengirim ringkasan nota ke WhatsApp pembeli dengan satu klik.
- US-08.4 Sebagai Admin, saya dapat mencetak ulang nota dengan tanda SALINAN.

**Nomor faktur**

- Format: `{PREFIX}/{YYYYMM}/{NNNN}` contoh `TBN/202612/0001`.
- Prefix dari pengaturan cabang; urutan reset setiap bulan; tidak pernah dipakai ulang, termasuk nota batal.

**Isi faktur A4/A5**

1. Kop: logo, nama Pesantren/Cabang, alamat, telepon.
2. Judul "FAKTUR PENJUALAN" + nomor + tanggal.
3. Identitas pembeli: nama/instansi, alamat, telepon, kecamatan.
4. Tabel: No, Kode, Nama Barang, Qty, Satuan, Harga, Diskon, Jumlah.
5. Ringkasan: Subtotal, Dana Pembinaan, Total, Terbilang.
6. Pembayaran: metode, rekening, jumlah dibayar, kembalian.
7. Catatan, area tanda tangan & stempel, footer "Terima kasih".
8. Cetak ulang: label "SALINAN" diagonal pada salinan.

**Isi struk thermal**

- 32 karakter (58 mm) / 48 karakter (80 mm).
- Nama barang maksimal 2 baris; qty × harga; diskon; total; tunai/kembali; nomor & tanggal; kasir.
- Tidak mencetak Dana Pembinaan terpisah jika muat? **Wajib** dicetak sebagai baris ringkas "Dana Pembinaan".

**WhatsApp**

- Tombol membuka `https://wa.me/{nomor}?text={pesan}`.
- Pesan berisi salam, nomor nota, total, rincian singkat, dan tautan faktur publik bertoken (berlaku 30 hari) atau instruksi melampirkan PDF.
- Jika nomor tidak ada, tombol nonaktif dengan tooltip "Nomor WhatsApp pelanggan belum diisi."
- Tidak ada klaim "terkirim otomatis"; pengguna menekan kirim di WhatsApp.

**Pembatalan**

- Hanya Admin, hanya pada hari yang sama, wajib alasan.
- Stok kembali, fee dan Dana Pembinaan dibalik, nomor tetap tercatat sebagai batal.
- Nota yang sudah diretur tidak dapat dibatalkan.

**AC**

- AC-08.1 Faktur 20 baris tidak terpotong pada A4; baris berlebih pindah halaman dengan header tabel.
- AC-08.2 Cetak ulang menampilkan "SALINAN" dan nomor nota yang sama.
- AC-08.3 Struk 58 mm tidak memotong angka total; field panjang dibungkus, bukan dipotong.
- AC-08.4 Tautan WhatsApp terisi nama pembeli, nomor nota, dan total dengan encoding benar.
- AC-08.5 Pembatalan mengembalikan stok tepat sebesar qty nota dan tercatat di audit.
- AC-08.6 Nota batal tidak dihitung pada laporan penjualan, laba, dana, maupun fee.

---

### FR-09 Stok

**User stories**

- US-09.1 Sebagai Admin, saya dapat menerima barang dari Pusat dan melihat kartu stok per item.
- US-09.2 Sebagai Admin, saya dapat melakukan opname dan menyesuaikan selisih.
- US-09.3 Sebagai Admin, saya dapat mencatat barang retur/rusak.
- US-09.4 Sebagai Admin, saya mendapat peringatan saat stok mendekati minimum.

**Jenis mutasi**

| Kode | Arah | Sumber | Efek saldo |
|---|---|---|---|
| `IN_PURCHASE` | Masuk | Penerimaan dari Pusat | + |
| `OUT_SALE` | Keluar | Faktur terbit | − |
| `IN_RETURN` | Masuk | Retur kondisi layak jual | + |
| `OUT_DAMAGE` | Keluar | Retur kondisi rusak / pemusnahan | − |
| `ADJ_OPNAME` | +/- | Opname | ± |
| `ADJ_OPENING` | Masuk | Stok awal cut-over | + |
| `ADJ_MANUAL` | +/- | Koreksi Admin + alasan | ± |

**Kartu stok**

Kolom wajib: Tanggal, Keterangan (jenis + nomor dokumen), Masuk, Keluar, Sisa. Filter tanggal, ekspor, cetak.

**Penerimaan barang**

- Nomor dokumen `TRM/YYYYMM/NNNN`.
- Asal default "Pusat (Nurul Falah Surabaya)".
- Qty > 0; harga beli default harga `CABANG`; dapat diubah dengan alasan.
- Dapat disimpan sebagai draf, diposting menambah stok.

**Opname**

- Sesi per tanggal; hanya satu sesi berstatus `draft` per hari.
- Sistem menampilkan stok sistem; Admin mengisi stok fisik.
- Selisih = fisik − sistem; wajib alasan jika ≠ 0.
- Posting membuat mutasi per item dan mengunci sesi.
- Barang dengan selisih 0 tidak membuat mutasi.
- Opname hanya untuk tipe `barang`.

**Retur**

- Maksimal 30 hari sejak nota; qty ≤ qty nota − retur sebelumnya.
- Kondisi `layak jual` menambah stok; `rusak` mengurangi stok dan masuk kategori rusak (tidak dapat dijual).
- Pengembalian dana: tunai atau transfer (wajib rekening).
- Dana Pembinaan dan fee RPQ dikoreksi proporsional terhadap qty retur.
- Nota retur bernomor `RTR/YYYYMM/NNNN`.

**Stok minimum**

- Ambang per produk; default 5.
- Daftar "Perlu dipesan" di dashboard dan halaman stok.
- Notifikasi setelah transaksi jika saldo ≤ minimum.

**AC**

- AC-09.1 Saldo tidak pernah negatif; percobaan menjual melebihi stok ditolak di server.
- AC-09.2 Kartu stok menampilkan saldo berjalan yang cocok dengan jumlah mutasi.
- AC-09.3 Opname fisik 7 dengan sistem 10 menghasilkan mutasi −3 dan saldo 7.
- AC-09.4 Retur 2 eks layak jual menambah stok 2; kondisi rusak tidak menambah stok jual.
- AC-09.5 Penerimaan 100 eks menambah saldo 100 dan tercatat di kartu stok dengan nomor dokumen.
- AC-09.6 Produk jasa tidak muncul pada form penerimaan/opname.

---

### FR-10 Fee RPQ

**User stories**

- US-10.1 Sebagai Admin, saya dapat melihat fee yang menjadi hak setiap RPQ.
- US-10.2 Sebagai Pengurus, saya dapat mengunduh rekap fee per kecamatan per periode.
- US-10.3 Sebagai Admin, saya dapat menandai fee sudah diserahkan.

**Aturan**

- Fee hanya dibuat untuk nota dengan pelanggan tipe `LEMBAGA` yang kecamatannya memiliki RPQ aktif.
- Tarif default 5%; dapat diubah per RPQ oleh Admin (0–20%).
- Basis = subtotal barang setelah diskon, **tidak termasuk** Dana Pembinaan dan ongkir.
- Fee tidak ditagihkan ke pembeli dan tidak muncul di faktur pembeli.
- Fee dicatat sebagai kewajiban dengan status `belum diserahkan` / `sudah diserahkan`.
- Pembatalan nota membatalkan fee; retur mengurangi fee proporsional.
- Nota RPQ (pelanggan tipe `RPQ`) tidak menghasilkan fee.

**AC**

- AC-10.1 Nota Lembaga Rp7.365.600 menghasilkan fee Rp368.280 pada RPQ kecamatan terkait.
- AC-10.2 Nota dengan pelanggan umum/RPQ tidak membuat baris fee.
- AC-10.3 Mengubah tarif RPQ tidak mengubah fee nota lama.
- AC-10.4 Rekap menampilkan total per kecamatan dan total keseluruhan yang sama dengan jumlah baris.
- AC-10.5 Menandai "sudah diserahkan" mencatat tanggal, pengguna, dan catatan.

---

### FR-11 Laporan

**User stories**

- US-11.1 Sebagai Pengurus, saya dapat melihat laba kotor per periode.
- US-11.2 Sebagai Admin, saya dapat merekonsiliasi penerimaan per rekening.
- US-11.3 Sebagai Admin, saya dapat mengunduh data untuk arsip.

**Daftar laporan P0**

| Kode | Laporan | Kolom utama | Filter |
|---|---|---|---|
| R-01 | Penjualan harian | Tanggal, no. nota, pembeli, jenis, metode, rekening, subtotal, dana, total, kasir, status | Rentang tanggal, jenis pembeli, kasir |
| R-02 | Rekap penerimaan | Rekening/metode, jumlah nota, total masuk | Rentang tanggal |
| R-03 | Laba kotor | No. nota, item, qty, harga jual net, modal, laba, margin | Tanggal, kategori, item |
| R-04 | Dana Pembinaan | Tanggal, nota, pembeli, item, basis, tarif, nilai | Tanggal, pembeli |
| R-05 | Fee RPQ | Kecamatan/RPQ, jumlah nota, basis, tarif, fee, status | Tanggal, kecamatan, status |
| R-09 | Pengeluaran per kategori | Tanggal, kategori, keterangan, metode, nominal, status | Tanggal, kategori |
| R-10 | Buku kas | Tanggal, keterangan, jenis, metode, nominal, saldo berjalan | Tanggal, metode, jenis |
| R-11 | Laba bersih & pembagian saham | Periode, omzet, HPP, pengeluaran, laba bersih, per pemilik (lembar, porsi, hak, status) | Periode |
| R-06 | Barang terlaris & pergerakan stok | Item, qty terjual, omzet, masuk, keluar, sisa | Tanggal, kategori |
| R-07 | Stok minimum | Item, saldo, minimum, saran pesan | Kategori |
| R-08 | Kartu stok | Tanggal, keterangan, masuk, keluar, sisa | Item, tanggal |

R-01 sampai R-06 adalah **enam laporan inti** yang dimaksud pada tujuan O-6. R-07 dan R-08 adalah tampilan operasional P0 yang memakai ledger dan master yang sama; keduanya tidak dihitung sebagai laporan periodik.

**Perilaku umum**

- Filter default: bulan berjalan.
- Total di footer; ekspor CSV & XLSX mengikuti filter aktif.
- Cetak A4 landscape dengan periode di header.
- Nota batal tidak dihitung; nota retur mengurangi qty/omzet sesuai nilai retur.
- Angka uang tanpa desimal, format `Rp1.234.567`.

**AC**

- AC-11.1 Total R-01 = jumlah total nota issued pada rentang, bukan termasuk Dana Pembinaan dua kali.
- AC-11.2 R-02 tunai + BRI + BSI + Mandiri = total pembayaran seluruh nota issued.
- AC-11.3 R-03: laba = (harga net − modal) × qty; margin = laba ÷ subtotal barang.
- AC-11.4 Ekspor XLSX memiliki nilai dan total yang sama dengan tampilan.
- AC-11.5 Kasir tidak dapat membuka R-03/R-05.
- AC-11.6 R-11: Σ hak pemilik = laba bersih; omzet − HPP − pengeluaran = laba bersih; semua angka juga tampil di halaman pemilik.

---

### FR-12 Pengguna & pengaturan

**User stories**

- US-12.1 Sebagai Admin, saya dapat mengelola akun dan peran.
- US-12.2 Sebagai Admin, saya dapat mengubah profil cabang, rekening, dan kebijakan diskon.

**Pengaturan**

| Grup | Isi |
|---|---|
| Profil | Nama badan, nama cabang, alamat, telepon, email, logo cetak |
| Faktur | Prefix, format nomor, catatan kaki, ukuran default (A4/A5), tampilkan logo |
| Rekening | Bank, nomor, atas nama, aktif |
| Harga | Pilih tier yang dikenai Dana Pembinaan, izin diskon manual kasir |
| Rpq | Tarif fee default |
| Saham | Daftar pemilik, lembar, saldo porsi; periode tutup buku (triwulan) |
| Stok | Minimum default, izin stok minus (default tidak) |
| Pengguna | Nama, email, peran, status, reset sandi |

**AC**

- AC-12.1 Admin tidak dapat menonaktifkan akunnya sendiri.
- AC-12.2 Mengubah prefix tidak mengubah nomor nota yang sudah terbit.
- AC-12.3 Menonaktifkan rekening menyembunyikannya dari pilihan pembayaran, tetapi nota lama tetap menampilkan nama rekening.
- AC-12.4 Semua perubahan pengaturan tercatat di audit dengan nilai sebelum/sesudah.

---

### FR-13 Audit log

**User stories**

- US-13.1 Sebagai Pengurus, saya dapat menelusuri siapa mengubah harga, membatalkan nota, atau menyesuaikan stok.

**Event minimum**

`login.success`, `login.failed`, `user.created`, `user.role_changed`, `price.updated`, `product.created`, `invoice.issued`, `invoice.voided`, `discount.override`, `stock.opname_posted`, `stock.adjusted`, `return.created`, `fee.settled`, `expense.created`, `expense.posted`, `expense.voided`, `period.closed`, `distribution.paid`, `settings.updated`.

**Atribut:** waktu, pengguna, aksi, entitas, ID, nilai sebelum/sesudah, alamat IP, perangkat.

**AC**

- AC-13.1 Audit tidak memiliki aksi edit/hapus di antarmuka.
- AC-13.2 Filter berdasarkan pengguna, aksi, dan tanggal.
- AC-13.3 Perubahan harga menampilkan harga lama dan baru per tier.

---

### FR-14 Impor data

**User stories**

- US-14.1 Sebagai Admin, saya dapat mengimpor 67 produk + harga dari Excel tanpa input ulang.
- US-14.2 Sebagai Admin, saya dapat melihat kesalahan per baris sebelum menyimpan.

**Template**

| Kolom | Wajib | Contoh |
|---|---|---|
| sku | Ya | TLW-001 |
| barcode | Tidak | 8991234567890 |
| nama | Ya | Tilawati 1 |
| kategori | Ya | Buku |
| satuan | Ya | eks |
| tipe | Ya | barang |
| harga_het | Tidak | 9000 |
| harga_cabang | Tidak | 5580 |
| harga_rpq | Tidak | 6750 |
| harga_lembaga | Tidak | 8100 |
| diskon_min_qty | Tidak | 2000 |
| diskon_tipe | Tidak | persen |
| diskon_nilai | Tidak | 4 |
| dana_tipe | Tidak | persen |
| dana_nilai | Tidak | 5 |
| stok_awal | Tidak | 120 |

**Perilaku**

- Unggah `.xlsx` maksimal 5 MB.
- Pratinjau 20 baris + ringkasan valid/galat.
- Baris galat dapat diunduh; baris valid tetap dapat diimpor.
- Impor ulang berdasarkan `sku` memperbarui, tidak menggandakan.
- Harga masuk sebagai versi baru dengan tanggal berlaku yang dipilih.
- Stok awal hanya boleh diimpor sekali; setelah ada mutasi, tombol dinonaktifkan.

**AC**

- AC-14.1 File tanpa kolom `sku`/`nama` ditolak sebelum diproses.
- AC-14.2 Baris dengan SKU duplikat dalam file dilaporkan.
- AC-14.3 Impor 67 baris selesai < 30 detik dan menghasilkan laporan hasil.
- AC-14.4 Impor ulang file yang sama tidak menambah produk baru.
- AC-14.5 Impor pembaruan harga (kolom `harga_het` berubah) membuat versi harga baru bertanggal, **tidak** mengubah nota lama, dan **tidak** menimpa aturan diskon/Dana yang sudah diubah Admin di aplikasi kecuali kolomnya diisi di file.

---

### FR-15 Jasa & administrasi penataran (P0 minimal)

**User stories**

- US-15.1 Sebagai Kasir, saya dapat mencatat pendaftaran penataran/sertifikasi sebagai transaksi tanpa stok.

**Perilaku**

- Produk tipe `jasa` dengan harga tier sesuai pelanggan.
- Qty = jumlah peserta.
- Field catatan per baris: nama peserta/kelas (opsional, maks. 200 karakter).
- Tidak membuat mutasi stok.
- Faktur mencetak catatan peserta.
- Pendaftaran peserta terstruktur (tabel peserta, sertifikat) masuk P1.

**AC**

- AC-15.1 Penjualan jasa tidak mengurangi stok dan tidak memunculkan peringatan stok.
- AC-15.2 Catatan peserta tercetak pada faktur dan tersimpan di nota.

---

### FR-16 Pengeluaran

**User stories**

- US-16.1 Sebagai Admin, saya dapat mencatat pengeluaran operasional cabang agar laba bersih dapat dihitung.
- US-16.2 Sebagai Admin, saya dapat melampirkan bukti dan membatalkan (void) pengeluaran yang salah dengan alasan.
- US-16.3 Sebagai Pengurus/Pemilik Saham, saya dapat melihat ringkasan pengeluaran per kategori.

**Field pengeluaran**

| Field | Wajib | Aturan |
|---|---|---|
| Tanggal | Ya | Dalam periode yang belum ditutup |
| Kategori | Ya | Gaji, operasional & listrik, transport/kirim, pembelian dari Pusat, setoran Dana Pembinaan, fee RPQ, lain-lain |
| Keterangan | Ya | 3–200 karakter |
| Nominal | Ya | Bilangan bulat > 0 |
| Metode | Ya | Tunai / BRI / BSI / Mandiri / rekening aktif |
| Bukti | Tidak | Gambar/PDF, maks. 5 MB |
| Status | Ya | `draft` → `posted` / `void` |

**Aturan**

- Pengeluaran `draft` dapat diubah; setelah `posted` **tidak dapat dihapus maupun diedit**.
- Koreksi hanya lewat **void** dengan alasan wajib; void mengembalikan laba bersih periode.
- Pengeluaran pada periode yang sudah `closed` ditolak: "Periode 2026-Q3 sudah ditutup."
- Pengeluaran tidak dihitung dua kali: **pembelian dari Pusat masuk HPP** (bagian yang terjual, via snapshot `CABANG`), sedangkan **pembayaran kas ke Pusat** dicatat di Buku Kas sebagai pengeluaran. Keduanya mengukur hal berbeda (laba vs arus kas) dan **tidak** dikurangkan bersamaan dari laba. Sisa stok yang belum terjual tidak memotong laba periode.
- Nominal yang dibatalkan tetap tampil dengan tanda `VOID` dan alasan.

**AC**

- AC-16.1 Posting gaji Rp3.500.000 mengurangi laba bersih periode tepat Rp3.500.000.
- AC-16.2 Menghapus/mengubah pengeluaran posted tidak tersedia; hanya "Batalkan".
- AC-16.3 Void mengembalikan angka laba bersih dan tercatat di audit.
- AC-16.4 Menyimpan pengeluaran tanpa kategori menampilkan "Kategori wajib dipilih."
- AC-16.5 Pengeluaran pada periode closed ditolak server.

---

### FR-17 Buku Kas

**User stories**

- US-17.1 Sebagai Admin, saya dapat melihat seluruh pemasukan & pengeluaran dengan saldo berjalan per rekening.
- US-17.2 Sebagai Admin, saya dapat mencocokkan saldo aplikasi dengan mutasi bank.
- US-17.3 Sebagai Pengurus, saya dapat mengunduh buku kas periode.

**Isi**

- Baris pemasukan otomatis dari penjualan (per metode/rekening) + pemasukan manual.
- Baris pengeluaran dari FR-16.
- Kolom: Tanggal, Keterangan, Jenis (masuk/keluar), Metode, Nominal, Saldo berjalan, Referensi dokumen.
- Filter: rentang tanggal, metode/rekening, jenis. Ringkasan saldo per rekening di atas tabel.

**AC**

- AC-17.1 Saldo akhir buku kas = total pemasukan − total pengeluaran untuk filter yang sama.
- AC-17.2 Rekap metode Tunai + BRI + BSI + Mandiri = total seluruh uang masuk.
- AC-17.3 Ekspor CSV/XLSX memuat nomor & total yang sama dengan tampilan.
- AC-17.4 Pemilik Saham hanya melihat ringkasan bulanan (tanpa rincian nota pelanggan).

---

### FR-18 Keuntungan & Pembagian Saham (per triwulan)

**User stories**

- US-18.1 Sebagai Admin, saya dapat menutup periode triwulan dan menghitung pembagian laba bersih ke 6 pemilik.
- US-18.2 Sebagai Pemilik Saham, saya dapat melihat hak saya, rincian perhitungannya, dan status pembayaran dari ponsel.
- US-18.3 Sebagai Pemilik Saham, saya dapat melihat tabel semua pemilik (terbuka).
- US-18.4 Sebagai Admin, saya dapat menandai pembagian sudah dibayar per pemilik.

**Master pemilik saham (data awal)**

| Nama | Lembar | Porsi |
|---|---|---|
| Nurokhim | 10 | 31,25% |
| Bagus AR | 10 | 31,25% |
| Saiful | 3 | 9,375% |
| Mubin | 3 | 9,375% |
| Fathoni | 3 | 9,375% |
| Mustaghfiroh | 3 | 9,375% |
| **Total** | **32** | **100%** |

**Perhitungan**

```text
revenue      = Σ line_net nota issued dalam periode − retur (nota batal tidak dihitung)
cogs         = Σ cost_unit × qty nota dalam periode − HPP retur
gross_profit = revenue − cogs
expenses     = Σ pengeluaran posted (bukan void) dalam periode
net_profit   = gross_profit − expenses            [tanpa cadangan]
hak_i        = round(net_profit × shares_i ÷ 32)   [dibulatkan ke rupiah]
Σ hak        = net_profit                          [selisih pembulatan → pemilik porsi terbesar]
```

- Periode triwulan Q1–Q4; kode `2026-Q4`.
- Periode harus `open` untuk menutup; tutup mengunci pengeluaran & distribusi periode itu.
- Pembagian dibuat satu baris per pemilik; porsi memakai `shares ÷ 32` **pada saat tutup**.
- Status distribusi: `dihitung` → `dibayar` (dengan tanggal & metode); perubahan status diaudit.
- Jika `net_profit` > 0: hak dibagi seperti rumus di atas.
- Jika `net_profit` < 0 (rugi), **rugi tidak dibagi dan tidak dimajukan (carry-forward)**. Rugi hanya dicatat dan ditampilkan sebagai status `rugi` dengan hak Rp0 untuk semua pemilik. Alasan: pemilik saham menerima keuntungan per periode; memajukan saldo merugi menciptakan utang antarperiode yang sulit dipertanggungjawabkan dan di luar lingkup pembukuan sederhana. Modal awal (Rp32.000.000) tidak berkurang — yang negatif hanya hasil satu periode.
- Halaman keuntungan menampilkan banner: "Periode ini rugi Rp…. Tidak ada pembagian. Modal saham tidak terpengaruh." Angka rugi tetap tampil transparan untuk semua pemilik.
- Bila implementasi menghendaki carry-forward kelak, itu masuk backlog P1 sebagai fitur baru, bukan perilaku default.
- Pemilik berperan ganda (Bagus) menerima hak lewat akun/identitas pemilik, terpisah dari peran Admin.

**AC**

- AC-18.1 Laba bersih Rp10.000.000 → Nurokhim Rp3.125.000, Bagus Rp3.125.000, Saiful/Mubin/Fathoni Rp937.500, Mustaghfiroh Rp937.499 (penyeimbang), total tepat Rp10.000.000.
- AC-18.2 Menutup periode menghasilkan status `dihitung` dan mengunci periode; edit pengeluaran ditolak.
- AC-18.3 Pemilik Saham tidak dapat membuka Kasir, Pengeluaran, atau menandai dibayar (403).
- AC-18.4 Halaman "Keuntungan Saya" menampilkan omzet, HPP, pengeluaran, laba bersih, porsi, nominal hak, dan status.
- AC-18.5 Menandai dibayar mencatat tanggal, pengguna, dan metode di audit.
- AC-18.6 Tabel semua pemilik tampil untuk setiap pemilik yang login (keputusan terbuka).
- AC-18.7 Periode rugi (laba bersih −Rp2.000.000) menampilkan status `rugi`, hak semua pemilik Rp0, dan banner "Tidak ada pembagian"; periode berikutnya dihitung bersih tanpa mengurangi rugi sebelumnya.
- AC-18.8 Pembelian dari Pusat Rp2.100.000: bagian terjual masuk HPP, sisa stok tidak memotong laba periode; pembayaran kas ke Pusat tercatat sebagai pengeluaran sehingga arus kas dan laba tidak dobel.

---

## 9. Aturan bisnis & perhitungan

### 9.1 Aturan bernomor

| ID | Aturan |
|---|---|
| BR-01 | Tier harga ditentukan oleh jenis pelanggan: umum → HET, RPQ → RPQ, Lembaga → LEMBAGA. |
| BR-02 | Harga yang dipakai adalah versi yang berlaku pada tanggal transaksi. |
| BR-03 | Diskon kuantitas berlaku jika `qty > ambang`; hanya satu aturan terbaik yang dipakai, tidak diakumulasi. |
| BR-04 | Diskon nominal adalah potongan per unit. Sistem menyarankan diskon (atau menerapkannya otomatis jika diaktifkan Admin); kasir mengonfirmasi atau mengubah. |
| BR-05 | Dana Pembinaan dihitung per baris setelah diskon, ditampilkan sebagai baris positif terpisah, tidak mengurangi omzet barang. |
| BR-06 | Ongkos kirim tidak masuk faktur (dibayar terpisah). |
| BR-07 | Metode pembayaran hanya tunai/transfer; transfer wajib rekening aktif. |
| BR-08 | Stok berkurang saat nota terbit, bukan saat keranjang dibuat. |
| BR-09 | Nota terbit bersifat tetap; koreksi lewat pembatalan (hari sama) atau retur. |
| BR-10 | Retur maksimal 30 hari, qty ≤ sisa yang belum diretur, kondisi menentukan arah stok. |
| BR-11 | Perubahan harga/modal tidak mengubah nota lama (snapshot). |
| BR-12 | Fee RPQ 5% dari subtotal Lembaga setelah diskon, untuk Lembaga di kecamatan dengan RPQ aktif; bukan bagian faktur pembeli. |
| BR-13 | Nomor nota unik per cabang/periode, tidak dipakai ulang termasuk nota batal. |
| BR-14 | Semua nilai uang dibulatkan setengah ke atas ke rupiah penuh per baris; total adalah jumlah baris. |
| BR-15 | Peringatan stok muncul jika saldo ≤ stok minimum. |
| BR-16 | Opname menyesuaikan saldo sebesar `fisik − sistem` dan wajib beralasan jika selisih ≠ 0. |
| BR-17 | Akses diperiksa di server untuk setiap aksi; UI hanya menyembunyikan, bukan mengamankan. |
| BR-18 | Tanggal & waktu memakai Asia/Jakarta; filter tanggal inklusif. |
| BR-19 | Terbilang dihasilkan otomatis dalam Bahasa Indonesia. |
| BR-20 | Scan barcode identik dalam 300 ms dianggap satu input. |
| BR-21 | **Laba bersih = laba kotor − total pengeluaran posted** pada periode; nota batal tidak dihitung, retur mengurangi omzet & HPP. |
| BR-22 | **Dasar pembagian adalah laba bersih, tanpa cadangan**; 100% laba bersih dibagi ke 6 pemilik. |
| BR-23 | **Porsi pemilik = lembar ÷ 32**. Karena 3/32 = 9,375% bukan kelipatan 0,01%, porsi 3 lembar dibulatkan ke bawah ke 938 bp (9,38%) dan sisa 0,05% dibagikan lewat mekanisme penyeimbang; alternatif: simpan `shares` dan hitung langsung dari lembar. |
| BR-24 | Hak rupiah dihitung per pemilik lalu dibulatkan; **selisih pembulatan diserahkan ke pemilik porsi terbesar** sehingga Σ hak = laba bersih tepat. |
| BR-25 | **Periode pembagian = triwulan** (Jan–Mar, Apr–Jun, Jul–Sep, Okt–Des); laporan keuangan & pembagian dibuat bersama paling lambat 30 hari setelah tutup. |
| BR-26 | Pengeluaran yang sudah `posted` **tidak dapat dihapus/diedit**; hanya void beralasan; periode `closed` menolak perubahan. |
| BR-27 | **Tabel pemilik saham terbuka** untuk semua pemilik/pengurus yang login dengan akses sah; tetap wajib login (bukan halaman publik tanpa autentikasi). |
| BR-28 | **Rugi periode tidak dibagi dan tidak dimajukan**; status `rugi`, hak semua pemilik Rp0, modal saham tidak berkurang. Carry-forward bukan perilaku default (backlog P1). |
| BR-29 | Pembelian dari Pusat: bagian terjual = HPP (snapshot `CABANG`); pembayaran kas ke Pusat = pengeluaran Buku Kas. Tidak ada pemotongan laba ganda. |
| BR-30 | Setiap pemilik saham memakai **akun login pribadi** (email unik); akun Admin/Pengurus milik orang yang sama tetap terpisah. |

### 9.2 Rumus

```text
unit_price      = harga tier yang berlaku pada tanggal transaksi
line_gross      = unit_price × qty
discount_pct    = aturan aktif terbaik, jika qty > ambang
line_net        = (unit_price × (1 − discount_pct)) × qty          [diskon persen]
                = (unit_price − discount_nominal) × qty             [diskon nominal]
dana_line       = line_net × dana_pct
                = dana_nominal × qty
subtotal        = Σ line_net
dana_total      = Σ dana_line
invoice_discount= diskon tingkat nota (khusus Admin)
total           = subtotal + dana_total − invoice_discount
gross_profit    = Σ (line_net − cost_unit × qty)
margin_pct      = gross_profit ÷ subtotal × 100
fee_rpq         = subtotal_lembaga × fee_rate            [jika RPQ aktif]
profit_after_fee= gross_profit − fee_rpq
change          = cash_tendered − total                  [tunai]

-- Keuangan & pembagian per periode triwulan
revenue_period  = Σ line_net issued − Σ retur
cogs_period     = Σ (cost_unit × qty) issued − Σ retur
gross_profit_p  = revenue_period − cogs_period
expenses_period = Σ pengeluaran posted
net_profit      = gross_profit_p − expenses_period
hak_shareholder = round(net_profit × shares ÷ 32)        [+ penyeimbang]
```

Catatan pembulatan: `line_net` dan `dana_line` dibulatkan ke rupiah penuh per baris; jangan membulatkan total saja.

### 9.3 Contoh perhitungan (data nyata dari Excel)

Nota Lembaga "TPQ Al-Hikmah", Kecamatan Semanding (memiliki RPQ), tanggal 7 Desember 2026.

| Item | Qty | Harga Lembaga | Bruto | Diskon | Net baris | Modal/unit | Laba |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tilawati 1 | 200 | 8.100 | 1.620.000 | — (ambang > 2.000) | 1.620.000 | 5.580 | 504.000 |
| Tilawati Peraga 1 | 150 | 39.900 | 5.985.000 | 4% = 239.400 | 5.745.600 | 33.600 | 705.600 |
| **Jumlah** | | | **7.605.000** | **239.400** | **7.365.600** | | **1.209.600** |

| Komponen | Nilai | Dasar |
|---|---:|---|
| Subtotal barang | Rp7.365.600 | Σ net baris |
| Dana Pembinaan Tilawati 1 (5%) | Rp81.000 | 5% × 1.620.000 |
| Dana Pembinaan Peraga 1 (3%) | Rp172.368 | 3% × 5.745.600 |
| **Total Dana Pembinaan** | **Rp253.368** | |
| **Total faktur** | **Rp7.618.968** | subtotal + dana |
| Fee RPQ 5% | Rp368.280 | 5% × 7.365.600 |
| Laba kotor | Rp1.209.600 | margin 16,42% |
| Laba setelah fee RPQ | Rp841.320 | laba − fee |
| Tunai | Rp7.700.000 | kembalian Rp81.032 |

Angka ini dipakai sebagai data uji wajib pada UAT (lihat `plan.md` §11.2).

### 9.3b Contoh pembagian triwulan (data uji wajib)

Periode **2026-Q4** (Oktober–Desember), ilustrasi:

| Komponen | Nilai |
|---|---:|
| Omzet neto periode | Rp90.000.000 |
| HPP periode | Rp62.000.000 |
| **Laba kotor** | **Rp28.000.000** |
| Pengeluaran posted (gaji, listrik, transport, dll.) | Rp18.000.000 |
| **Laba bersih (dibagi 100%)** | **Rp10.000.000** |

| Pemilik | Lembar | Porsi | Hak |
|---|---:|---:|---:|
| Nurokhim | 10 | 31,25% | Rp3.125.000 |
| Bagus AR | 10 | 31,25% | Rp3.125.000 |
| Saiful | 3 | 9,375% | Rp937.500 |
| Mubin | 3 | 9,375% | Rp937.500 |
| Fathoni | 3 | 9,375% | Rp937.500 |
| Mustaghfiroh | 3 | 9,375% | Rp937.499 |
| **Total** | **32** | **100%** | **Rp10.000.000** |

Baris terakhir memuat penyeimbang Rp1 agar jumlah tepat. Urutan pemberian penyeimbang ditentukan
oleh porsi terbesar; bila porsi terbesar lebih dari satu, penyeimbang dibagikan sejak abjad nama.

### 9.4 Matriks keputusan tepi

| Situasi | Perilaku |
|---|---|
| Qty tepat di ambang `>` | Tidak dapat diskon |
| Dua aturan diskon terpenuhi | Pilih nilai potongan terbesar |
| Tier harga kosong | Blokir penjualan, arahkan Admin mengisi harga |
| Harga tier = 0 | Blokir; harga 0 hanya untuk produk gratis yang ditandai khusus |
| Pelanggan Lembaga tanpa kecamatan | Wajib isi kecamatan; jika tidak ada RPQ, tanpa fee |
| Retur melebihi qty nota | Ditolak server |
| Nota belum dicetak lalu di-refresh | Tetap tersimpan; tombol cetak tersedia di detail |
| Ganti pelanggan setelah ada item | Hitung ulang tier + diskon + dana setelah konfirmasi |
| Harga berubah saat keranjang terbuka | Harga di keranjang dipertahankan; beri tahu "Harga berubah, muat ulang" saat bayar |
| Stok berubah karena kasir lain | Validasi ulang saat finalisasi; jika kurang, tampilkan sisa terbaru |
| Sesi habis saat membayar | Draft disimpan; setelah login, transaksi dipulihkan |
| Pengeluaran pada periode tertutup | Ditolak: "Periode 2026-Q3 sudah ditutup." |
| Laba bersih negatif | Tampilkan rugi; hak semua pemilik Rp0; keterangan "Rugi periode ini tidak dibagikan dan tidak dimajukan." |

---

## 10. Data & migrasi

| Data | Sumber | Aturan |
|---|---|---|
| Produk & harga | Sheet `CABANG`, `RPQ` | Normalisasi 67 baris; parser mengurai *merged cells* seri; 3 SKU belum lengkap mengikuti keputusan A-08 |
| Diskon | Kolom `TAMBAHAN DISC` | Konversi `4%`, `0.04`, `3000` ke tipe yang benar |
| Dana Pembinaan | Kolom `Dana Pembinaan` | `0.03`/`3%` → persen; `500`/`1000` → nominal |
| Pelanggan | Wawancara | 20 RPQ + Lembaga aktif minimal 20 |
| Rekening | Rekap keuangan | BRI, BSI, Mandiri; tambah jika ada |
| Stok awal | Hitung fisik | Satu kali, tanggal cut-over |
| Pemilik saham | `pembagian saham.jpeg` | 6 pemilik; lembar & harga/lembar; porsi dihitung otomatis |
| Pengeluaran historis | Rekap keuangan | Opsional; mulai dari periode berjalan saat go-live |

Kualitas data: 37 dari 67 item memiliki HET, 31 memiliki harga modal, 29 memiliki harga Lembaga, 35 memiliki aturan Dana Pembinaan. Item tanpa harga tidak dapat dijual hingga dilengkapi; aplikasi harus menunjukkan daftar tersebut kepada Admin, bukan gagal diam-diam.

---

## 11. Kebutuhan non-fungsional

| Kategori | Target |
|---|---|
| Performa | Halaman < 2,5 s (p95, 4G); pencarian < 300 ms; finalisasi nota < 1 s |
| Kapasitas | 1 cabang, 10 pengguna (4 internal + 6 pemilik), 1.000 produk, 500 nota/bulan, retensi 5 tahun |
| Ketersediaan | 99,5% pada jam operasional (08.00–17.00 WIB) |
| Pemulihan | RPO 24 jam, RTO 4 jam; uji restore sebelum go-live |
| Keamanan | TLS, Argon2id, RBAC server-side, rate limit, audit, tanpa data sensitif di log |
| Privasi | Hanya nama, instansi, telepon, alamat; tidak ada NIK/data pembayaran kartu |
| Aksesibilitas | WCAG 2.1 AA: kontras, fokus terlihat, navigasi keyboard, label form |
| Browser | Chrome/Edge 2 versi terakhir; resolusi minimum 1366×768 |
| Cetak | A4, A5, thermal 58/80 mm; hasil identik di Chrome & Edge |
| Lokalisasi | Bahasa Indonesia, `dd/mm/yyyy`, pemisah ribuan titik, WIB |
| Auditabilitas | Semua aksi sensitif tercatat dan tidak dapat diubah |
| Maintainability | Migrasi DB berversi, seed data, staging terpisah |
| Keandalan angka | Uang disimpan sebagai integer rupiah; tidak ada floating point |

---

## 12. Keadaan antarmuka wajib

| Keadaan | Contoh |
|---|---|
| Kosong | "Belum ada transaksi hari ini." + tombol "Buka Kasir" |
| Memuat | Skeleton baris tabel, bukan spinner penuh layar |
| Galat validasi | Di bawah field: "Kecamatan wajib dipilih." |
| Galat sistem | "Transaksi gagal disimpan. Stok tidak berubah. Coba lagi." + ID kejadian |
| Stok kurang | "Stok tidak cukup. Tersisa 3 eks." |
| Harga belum ada | "Harga LEMBAGA belum diisi untuk produk ini." + tautan ke produk (Admin) |
| Periode tertutup | "Periode 2026-Q3 sudah ditutup. Pengeluaran tidak dapat diubah." |
| Laba rugi | "Laba bersih periode ini negatif (Rp…). Tidak ada pembagian; modal saham tidak terpengaruh." |
| Koneksi putus | Banner "Koneksi terputus. Transaksi tidak dapat disimpan." |
| Sesi habis | Dialog login ulang; draft dipertahankan |
| Cetak diblokir | "Izinkan pop-up untuk mencetak faktur." |
| Sukses | Toast "Nota TBN/202612/0031 tersimpan." + aksi "Cetak" / "WhatsApp" |
| Konfirmasi destruktif | Dialog dengan ringkasan dampak + alasan wajib |

---

## 13. Metrik & telemetri

**Produk**

- Waktu rata-rata menyelesaikan satu nota (dari buka kasir sampai simpan).
- Persentase nota yang dicetak/dikirim.
- Jumlah koreksi setelah nota terbit.
- Selisih opname bulanan.
- Jumlah produk tanpa harga per tier.

**Teknis**

- Error rate finalisasi, latency p95, kegagalan cetak (dilaporkan pengguna).
- Backup sukses/gagal.

Tanpa pelacakan perilaku pihak ketiga; analitik hanya agregat internal, tanpa PII.

---

## 14. Rencana rilis

| Tahap | Isi | Kriteria keluar |
|---|---|---|
| Internal alpha | Semua P0 dengan data contoh | 16 skenario UAT internal lulus |
| UAT cabang | Data nyata, 3 pengguna | Tidak ada cacat kritis/tinggi |
| Pilot | Operasional harian, pendampingan | 1 minggu tanpa kehilangan data |
| Stabil | Perbaikan, evaluasi KPI | Siap backlog P1 |

Jadwal mengikuti `plan.md` §7. Perubahan lingkup harus mengubah jadwal, bukan diam-diam menambah beban tim.

---

## 15. Pertanyaan terbuka

1. Apakah Dana Pembinaan dikenakan pada semua pembeli atau hanya Lembaga? Apakah disetor ke Pusat?
2. Fee RPQ dihitung sebelum atau sesudah diskon? Dibayar per nota atau periodik?
3. Apakah piutang/tempo benar-benar tidak dipakai? Rekap lama memiliki kolom "Sisa Piutang".
4. Berapa jumlah cabang saat rilis dan bagaimana kode cabangnya?
5. Apakah `CABANG` adalah harga beli Cabang dari Pusat?
6. Mohon contoh faktur lama dan ukuran setengah A4 yang dipakai.
7. Untuk 3 produk dengan kolom harga kosong (`Panduan 7 Lagu` & `Al-Qur'an Hafalan` tanpa harga Lembaga; `Songkok Tilawati` baru ada harga Cabang), berapa harga jual yang berlaku?
8. Apakah nomor faktur harus mengikuti format lama?
9. Apakah Pengurus perlu melihat lintas cabang?
10. Apakah "KPA" pada nama file sama dengan RPQ?

Tanpa jawaban ini, pengembangan dapat dimulai dengan asumsi di `plan.md` §3.4, tetapi harus dikonfirmasi sebelum UAT.

---

## 16. Peta layar

| Layar | Wireframe | FR |
|---|---|---|
| Login | W-01 | FR-01 |
| Dashboard | W-02 | FR-02 |
| Kasir | W-03, W-04 | FR-05, FR-06 |
| Pembayaran | W-05 | FR-07 |
| Faktur & struk | W-06 | FR-08 |
| Produk — daftar | W-07 | FR-03 |
| Produk — detail & harga | W-08 | FR-03 |
| Stok — kartu | W-09 | FR-09 |
| Stok — penerimaan | W-10 | FR-09 |
| Stok — opname | W-11 | FR-09 |
| Pelanggan & RPQ | W-12 | FR-04, FR-10 |
| Laporan | W-13 | FR-11 |
| Pengaturan & pengguna | W-14 | FR-12, FR-13 |
| Keadaan & responsif | W-15 | Semua |
| Pengeluaran | W-17 | FR-16 |
| Buku Kas | W-18 | FR-17 |
| Keuntungan & pembagian saham | W-19, W-20 | FR-18 |

---

*Setiap perubahan pada aturan harga, fee, Dana Pembinaan, pengeluaran, atau pembagian saham wajib memperbarui §9 dan contoh perhitungan, lalu diuji ulang pada UAT.*
