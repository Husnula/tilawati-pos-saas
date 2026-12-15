# Rencana: Peran Pemilik Saham & Pencatatan Pemasukan-Pengeluaran

**Status:** DISETUJUI — eksekusi perubahan dokumen berjalan (§5)
**Tanggal:** 8 Desember 2026 (diperbarui 9 Desember 2026 dengan jawaban §8)
**Proyek:** Tilawati POS — Cabang Tuban
**Rujukan:** `plan.md` (v1.1), `prd.md`, `wireframes.md`, `design_system.md`, `pembagian saham.jpeg`

> Catatan lanjutan antar-sesi. Keputusan di §8 sudah final dan telah dipakai untuk
> memperbarui `prd.md`, `plan.md`, `wireframes.md`, dan `design_system.md` ke **v1.2**.

---

## 1. Latar belakang & kondisi sekarang

- Dokumen desain sudah lengkap (`prd.md`, `plan.md`, `wireframes.md`, `design_system.md`), tetapi **belum ada kode aplikasi** di folder ini.
- Peran awal 4: **Kasir, Admin, Pengurus, Vendor**. Ditambah peran baru **Pemilik Saham** (`shareholder`).
- Modul uang yang sudah ada: penjualan, pembayaran, fee RPQ, laba kotor.
- **Belum ada** pencatatan pengeluaran; **belum ada** distribusi keuntungan ke pemegang saham.
- Bagus AR merangkap: pemilik saham **dan** Admin Cabang (lihat keputusan P3).

### Data pemegang saham (dari `pembagian saham.jpeg`)

| No | Nama | Jumlah Saham (lembar) | Harga/Lembar | Jumlah Uang | Porsi |
|---|---|---|---|---|---|
| 1 | Nurokhim | 10 | Rp 1.000.000 | Rp 10.000.000 | 31,25% |
| 2 | Bagus AR | 10 | Rp 1.000.000 | Rp 10.000.000 | 31,25% |
| 3 | Saiful | 3 | Rp 1.000.000 | Rp 3.000.000 | 9,375% |
| 4 | Mubin | 3 | Rp 1.000.000 | Rp 3.000.000 | 9,375% |
| 5 | Fathoni | 3 | Rp 1.000.000 | Rp 3.000.000 | 9,375% |
| 6 | Mustaghfiroh | 3 | Rp 1.000.000 | Rp 3.000.000 | 9,375% |
| | **TOTAL** | **32** | Rp 1.000.000 | **Rp 32.000.000** | **100%** |

Catatan: porsi dihitung `lembar ÷ 32` (mis. 3 ÷ 32 = 9,375%). Porsi disimpan sebagai
pecahan eksak (lembar & total 32); nominal rupiah yang dibulatkan, bukan persentasenya.
Hal ini menghindari pembulatan desimal mengambang.

---

## 2. Peran baru: Pemilik Saham (`role = shareholder`)

**Hak akses (baca-saja, lebih sempit dari Pengurus):**

| Fitur | Pemilik Saham |
|---|---|
| Dashboard pemilik (ringkasan laba + bagiannya, **tabel semua pemilik**) | Ya |
| Laba rugi periode + rincian omzet − HPP − pengeluaran | Ya (baca) |
| "Keuntungan Saya" (lembar, %, nominal hak, status bayar) | Ya |
| Tabel semua pemilik saham (nama, lembar, %, nominal) | **Ya (terbuka)** |
| Kasir, produk, stok, pelanggan | Tidak |
| Pengeluaran & Buku Kas (ubah) | Tidak |
| Laporan operasional lain | Tidak |

### Keputusan P1 (sudah final)

- **Terbuka untuk semua pemilik/pengurus yang memiliki akses sah.** Tabel 6 pemilik (nama,
  lembar, %, nominal) ditampilkan penuh pada dashboard pemilik. Tetap **wajib login** dan
  dicek server, karena data ini juga memuat angka laba periode.

### Keputusan P2b — perlakuan rugi (rekomendasi diterapkan)

- **Rugi tidak dibagi dan tidak dimajukan (no carry-forward).** Periode rugi dicatat status
  `rugi`; hak semua pemilik Rp0; modal saham Rp32.000.000 **tidak berkurang**. Alasan:
  paling sederhana, jujur untuk pembukuan kas kecil, dan tidak menimbulkan "utang periode"
  yang sulit diaudit tanpa neraca penuh. Carry-forward bila kelak dibutuhkan → backlog P1.

### Keputusan tambahan

- **Pembelian dari Pusat:** bagian yang terjual masuk **HPP** (snapshot `CABANG`), pembayaran
  kas ke Pusat masuk **Buku Kas** (pengeluaran). Dua ukuran berbeda (laba vs arus kas), tidak
  dipotong dua kali; stok belum terjual tidak memotong laba periode.
- **Akun pemilik:** keenam pemilik memakai **akun login ponsel masing-masing** (bukan sekadar
  tautan PDF). Bagus tetap punya akun Admin terpisah.

---

## 3. Landasan: Modul Pencatatan Pemasukan & Pengeluaran

Fitur wajib karena menjadi basis pembagian keuntungan.

### a. Pemasukan (`cash_in`)
- Otomatis dari penjualan (tunai & transfer, per rekening).
- Manual: pemasukan lain / modal tambahan (`source`: penjualan | manual | lainnya).

### b. Pengeluaran (`cash_out`)
- Kategori: gaji, operasional & listrik, transport/kirim, pembelian barang dari Pusat,
  setoran Dana Pembinaan, pembayaran fee RPQ, dll.
- Field: tanggal, kategori, keterangan, nominal, metode (tunai/BRI/BSI/Mandiri),
  lampiran bukti (opsional), pembuat & waktu, status (draft/posted).
- **Tidak boleh dihapus** setelah posted — hanya pembatalan (void) dengan alasan.

### c. Buku Kas & Rekap
- Saldo per rekening & kas = pemasukan − pengeluaran; dicocokkan dengan mutasi.
- Rekap laba kotor per periode, dikurangi pengeluaran → laba bersih.

---

## 4. Perhitungan keuntungan & distribusi dividen

**Keputusan P2:** basis untung = **Laba Bersih**, **tanpa cadangan**.
**Keputusan P4:** periode **per 3 bulan (triwulan)**, laporan keuangan + pembagian hasil sekaligus.

Alur per periode triwulan:

```text
Omzet penjualan (neto, faktur issued − retur; faktur batal tidak dihitung)
 − HPP (kolom CABANG dari snapshot nota)
 = Laba kotor
 − Total pengeluaran periode (cash_out posted)
 = Laba bersih  ← 100% dibagi, tanpa cadangan
 ├─ Nurokhim        10/32 = 31,25%  = 3.125 bp
 ├─ Bagus AR        10/32 = 31,25%  = 3.125 bp
 ├─ Saiful           3/32 =  9,375% =   937,5 bp → disimpan 9375/10000
 ├─ Mubin            3/32 =  9,375%
 ├─ Fathoni          3/32 =  9,375%
 └─ Mustaghfiroh     3/32 =  9,375%
```

**Aturan pembulatan wajib:** hak per pemilik = `laba bersih × lembar ÷ 32`, dibulatkan ke
rupiah. Selisih pembulatan diberikan ke **pemilik porsi terbesar** agar `Σ hak = laba bersih`
tepat, tanpa selisih 1 rupiah.
Contoh: laba bersih Rp10.000.000 → Nurokhim/Bagus Rp3.125.000; Mustaghfiroh (penyeimbang)
Rp937.499; Saiful, Mubin, Fathoni masing-masing Rp937.500.

- Tabel **`shareholders`** (nama, lembar, harga/lembar, user_id opsional, aktif). Porsi dihitung dari `lembar ÷ 32`.
- Tabel **`profit_periods`** (periode triwulan, omzet, HPP, pengeluaran, laba bersih, status buka/tutup).
- Tabel **`profit_distributions`** (per pemilik: lembar saat tutup, porsi, nominal hak, penyeimbang, status dihitung/dibayar).
- Tabel **`profit_distributions`** (per pemilik per periode: lembar saat tutup, porsi, nominal hak, penyeimbang, status belum/sudah dibayar, tanggal bayar, metode, bukti).
- Pemilik saham membuka **"Keuntungan Saya"** → filter periode → angka hak + status cair.
  Daftar semua hak pemilik juga tampil (P1 terbuka).
- Admin/Pengurus yang **menutup periode** dan **menandai dibayar** tercatat di audit log.
  Penandaan "dibayar" adalah aksi uang → audit wajib.

**Periode triwulan** (4 periode per tahun): Q1 Jan–Mar, Q2 Apr–Jun, Q3 Jul–Sep, Q4 Okt–Des.
Batas laporan: paling lambat 30 hari setelah periode tutup.

---

## 5. Rencana perubahan dokumen (SEDANG/DONE — v1.2)

| File | Perubahan | Status |
|---|---|---|
| `prd.md` | Persona & matriks akses "Pemilik Saham"; FR-16 Pengeluaran, FR-17 Buku Kas, FR-18 Keuntungan & pembagian (triwulan); BR-21…BR-27; laporan R-09…R-11 | Diterapkan |
| `plan.md` | Role `shareholder`; entitas `shareholders`, `cash_flows`, `profit_periods`, `profit_distributions`; lingkup & estimasi; layar pemilik mobile-first; data contoh 6 pemilik | Diterapkan |
| `wireframes.md` | Layar baru: Pengeluaran (W-17), Buku Kas (W-18), Keuntungan Saya & Pembagian (W-19), versi ponsel pemilik | Diterapkan |
| `design_system.md` | Lencana status pembagian (DIHITUNG/DIBAYAR), ikon menu pemilik, catatan laporan triwulan cetak | Diterapkan |

Semua dokumen naik ke **v1.2**; data pemegang saham dari gambar masuk sebagai data contoh.

---

## 6. Urutan pengerjaan

1. ~~Konfirmasi P1–P4~~ — **selesai** (§8).
2. Update keempat dokumen → **selesai (draft v1.2)**, perlu review pemilik.
3. Setelah dokumen oke **dan folder kode dibuat**, implementasi berurutan:
   - skema DB (`shareholders`, `cash_flows`, `profit_periods`, `profit_distributions`);
   - modul pengeluaran & buku kas;
   - dashboard pemilik & halaman keuntungan;
   - proses tutup periode triwulan & pembagian dividen.

---

## 7. Pertanyaan konfirmasi

Semua pertanyaan awal P1–P4 **sudah terjawab** (§8) dan pertanyaan lanjutan (HPP pembelian,
perlakuan rugi, akun pemilik) **sudah diputuskan** pada sesi 9 Des 2026:

1. **HPP pembelian — disepakati.** Bagian terjual → HPP (snapshot `CABANG`); pembayaran kas ke
   Pusat → pengeluaran Buku Kas. Tidak dipotong dua kali.
2. **Rugi — diterapkan rekomendasi.** Tidak dibagi, tidak dimajukan; status `rugi`, hak Rp0,
   modal saham tidak berkurang.
3. **Akun pemilik — disepakati.** Keenam pemilik memakai **akun login ponsel** masing-masing.

Tidak ada pertanyaan lanjutan yang memblokir implementasi.

---

## 8. Jawaban konfirmasi (SELESAI)

- **P1 (kerahasiaan):** **Terbuka** — semua pemilik/pengurus dengan akses sah (login) dapat melihat tabel semua pemilik.
- **P2 (basis untung):** **Laba Bersih** (omzet − HPP − pengeluaran). **Tanpa cadangan** — 100% dibagi.
- **P3 (pemilik = admin/pengurus):** **Ada yang berperan ganda** — role **dipisah**. Satu orang
  dapat memiliki dua akun/peran (mis. Bagus sebagai Admin Cabang sedang memakai peran Admin,
  dan akun `shareholder` terpisah untuk melihat dividen). Hak tidak digabung otomatis.
- **P4 (periode dividen):** **Per 3 bulan (triwulan)** — laporan keuangan dibuat dan pembagian
  hasil dijalankan bersamaan tiap akhir triwulan.
- **P5 (HPP pembelian):** Bagian terjual → HPP; pembayaran kas ke Pusat → pengeluaran. Tidak dobel.
- **P6 (rugi):** Tidak dibagi & tidak dimajukan; hak Rp0, modal saham tetap; status `rugi`.
- **P7 (akun pemilik):** Keenam pemilik memakai akun login ponsel sendiri-sendiri.
- **Catatan tambahan:** data saham 6 pemilik × 32 lembar × Rp1.000.000 = Rp32.000.000 dari
  `pembagian saham.jpeg` dipakai sebagai data contoh; Bagus AR tercatat sebagai pemilik 10 lembar.

---

*Dokumen ini selesai untuk tahap perencanaan. Langkah berikutnya: review dokumen v1.2, lalu
buat folder kode dan mulai implementasi sesuai §6.*
