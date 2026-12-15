# Wireframes
## Tilawati POS — Alur layar & tata letak

| | |
|---|---|
| Versi | 1.2 |
| Tanggal | 9 Desember 2026 |
| Basis | `prd.md` v1.2 dan `plan.md` v1.2 |
| Perangkat acuan | Kasir/Admin: Laptop 1440×900 (min. 1366×768); Pengurus & Pemilik Saham: Ponsel 360–430 px (mobile-first), Chrome/Safari |
| Dokumen terkait | `design_system.md` |
| Revisi 1.1 | 7 Des 2026 — Cabang Tuban, Cloudflare Pages, Pengurus mobile-first |
| Revisi 1.2 | 9 Des 2026 — Pengeluaran (W-17), Buku Kas (W-18), Keuntungan & pembagian saham (W-19), ponsel pemilik (W-20) |

Wireframe ini adalah kontrak struktur. Semua angka contoh mengikuti `prd.md` §9.3 dan §9.3b.

### Konvensi

```text
┌ ┐ └ ┘   batas wilayah / panel
│         pemisah kolom
[ ... ]   tombol atau input
(•) ( )   pilihan tunggal
>         menu navigasi aktif
▾         dropdown
F2 / Esc  tombol pintas keyboard
—         tidak ada nilai
```

- Lebar kanvas 95 karakter. Sidebar 18 karakter; area kerja 74 karakter.
- Sidebar selalu hijau gelap; area kerja terang. Pada cetak, sidebar tidak pernah ikut tercetak.
- Fokus keyboard harus selalu terlihat. Aksi utama satu per layar.
- Label form di atas input, bukan placeholder.
- Semua nominal memakai format `Rp1.234.567`; tabel boleh menghilangkan `Rp` agar rapat.
- Warna status selalu disertai teks, tidak pernah warna saja.

### Peta layar

| Kode | Layar | Peran | FR |
|---|---|---|---|
| W-01 | Login | Semua | FR-01 |
| W-02 | Dashboard | Admin, Pengurus | FR-02 |
| W-03 | Kasir | Kasir, Admin | FR-05, FR-06 |
| W-04 | Pilih pelanggan | Kasir, Admin | FR-04 |
| W-05 | Pembayaran | Kasir, Admin | FR-07 |
| W-06 | Faktur & struk | Kasir, Admin, Pengurus | FR-08 |
| W-07 | Daftar produk | Admin, Pengurus | FR-03 |
| W-08 | Detail produk & harga | Admin | FR-03 |
| W-09 | Kartu stok | Admin, Pengurus | FR-09 |
| W-10 | Penerimaan barang | Admin | FR-09 |
| W-11 | Opname | Admin | FR-09 |
| W-12 | Pelanggan & RPQ | Admin, Pengurus | FR-04, FR-10 |
| W-13 | Laporan | Admin, Pengurus | FR-11 |
| W-14 | Pengaturan & pengguna | Admin | FR-12, FR-13 |
| W-15 | Keadaan & responsif | Semua | Semua |
| W-16 | Tampilan ponsel Pengurus (390 px) | Pengurus | FR-02, FR-08, FR-09, FR-10, FR-11 |
| W-17 | Pengeluaran (daftar & form) | Admin, Pengurus (baca) | FR-16 |
| W-18 | Buku Kas | Admin, Pengurus (baca) | FR-17 |
| W-19 | Keuntungan & pembagian saham | Admin, Pengurus | FR-18 |
| W-20 | Ponsel Pemilik Saham (390 px) | Pemilik Saham | FR-18, FR-02 |

Alur utama:

```text
Login → Dashboard → Kasir → Pilih pelanggan → Keranjang
      → Pembayaran → Nota terbit → Cetak / WhatsApp → Stok berkurang
                                   └→ Laporan & fee RPQ

Pengeluaran → Buku Kas ─┐
Nota & laba kotor ──────┴→ Laba bersih → Tutup triwulan → Pembagian 6 pemilik
                                                          └→ Pemilik: "Keuntungan Saya"
```


## W-01 — Login

| | |
|---|---|
| Tujuan | Masuk dengan akun yang tepat; menetapkan konteks cabang. |
| Pengguna | Kasir, Admin, Pengurus, Vendor. |
| Aksi utama | Masuk. |
| Masuk dari | URL aplikasi; redirect otomatis jika sesi masih aktif. |
| Shortcut | `Enter` mengirim form; `Tab` berpindah field. |

```text
┌──────────────────────────────────────────────┬──────────────────────────────────────────────┐
│                                              │                                              │
│ [logo] TILAWATI                              │ Masuk ke Tilawati POS                        │
│                                              │ Cabang Tuban                                 │
│ Penjualan tertib. Stok akurat.               │                                              │
│                                              │ Email                                        │
│ Satu transaksi menghasilkan nota,            │ [ kasir@tilawati.org              ]          │
│ stok, kas, laba, dan bagi hasil RPQ          │                                              │
│ tanpa rekap ulang.                           │ Kata sandi                                   │
│                                              │ [ ••••••••••••                    ]          │
│ ── Empat pilar Tilawati ──                   │                                              │
│ Praktis · Lagu rost · Klasikal               │ [ Masuk                         ]            │
│ Baca simak                                   │                                              │
│                                              │ Lupa kata sandi? Hubungi Admin.              │
│                                              │                                              │
│ Mudah & menyenangkan                         │ v1.2 · Waktu server: WIB                     │
│                                              │                                              │
└──────────────────────────────────────────────┴──────────────────────────────────────────────┘
```

Panel kiri berlatar hijau tinta `#04140E` dengan pola geometris 3% opasitas dan wordmark Arab dari `logo.png`. Panel kanan berlatarbelakang putih. Di bawah 900 px, panel kiri menghilang dan logo kecil muncul di atas form. Pesan galat login diletakkan di atas field, tidak memakai toast, agar terbaca pembaca layar.


- Galat: “Email atau kata sandi tidak sesuai.” Tidak menyebut bagian mana yang salah.
- Setelah 5 kegagalan: “Terlalu banyak percobaan. Coba lagi dalam 15 menit.”
- Jika sesi habis saat keranjang terisi: dialog login ulang di atas layar kasir, draft tetap tersimpan.
- Tombol “Masuk” berubah menjadi “Memeriksa…” dan nonaktif selama proses.


## W-02 — Dashboard

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Dashboard                                           Des 2026 ▾   Bagus ▾ │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Dashboard                                            Periode: Des 2026 ▾ │
│                  │ Ringkasan operasional Cabang Tuban                      [ Buka Kasir → ] │
│ > Dashboard      │                                                                          │
│   Kasir          │ ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐│
│   Produk         │ │ Penjualan hari ini  │  │ Laba kotor Desember │  │ Dana Pembinaan      ││
│   Stok           │ │ Rp 0                │  │ Rp 4.820.400        │  │ Rp 812.400          ││
│   Pelanggan      │ │ 0 nota              │  │ margin 18,2%        │  │ 14 nota             ││
│   Laporan        │ └─────────────────────┘  └─────────────────────┘  └─────────────────────┘│
│ > Keuangan       │                                                                          │
│     Pengeluaran  │ ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐│
│     Buku kas     │ │ Fee RPQ tertunda    │  │ Stok minimum        │  │ Harga belum lengkap ││
│     Keuntungan   │ │ Rp 1.284.900        │  │ 4 produk            │  │ 3 SKU               ││
│   Pengaturan     │ │ 6 kecamatan         │  │ [Lihat daftar]      │  │ [Lengkapi]          ││
│                  │ └─────────────────────┘  └─────────────────────┘  └─────────────────────┘│
│ ──────────────── │                                                                          │
│ Bagus            │ ┌─────────────────────┐  ┌─────────────────────┐                         │
│ Admin Cabang     │ │ Laba bersih Q4      │  │ Pengeluaran Des     │                         │
│ [Keluar]         │ │ Rp 3.218.000        │  │ Rp 2.140.000        │                         │
│                  │ │ periode berjalan    │  │ 14 transaksi        │                         │
│                  │ └─────────────────────┘  └─────────────────────┘                         │
│                  │                                                                          │
│                  │ Perlu perhatian                                                          │
│                  │ • 4 produk di bawah stok minimum                                         │
│                  │ • 3 SKU belum punya harga lengkap                                        │
│                  │ • 1 nota belum dicetak (7 Des)                                           │
│                  │ • Fee RPQ 6 kecamatan belum diserahkan                                   │
│                  │                                                                          │
│                  │ Penjualan 14 hari terakhir                                               │
│                  │ 3,2 jt ┤                                                                 │
│                  │        │              █                                                  │
│                  │ 2,4 jt ┤        █     █        █                                         │
│                  │        │  █     █  █  █     █  █                                         │
│                  │ 1,6 jt ┤  █  █  █  █  █  █  █  █  █                                      │
│                  │        │  █  █  █  █  █  █  █  █  █                                      │
│                  │ 0,8 jt ┤  █  █  █  █  █  █  █  █  █  █                                   │
│                  │        └──┬──┬──┬──┬──┬──┬──┬──┬──┬──                                    │
│                  │          24 25 26 27 28 29 30 01 02 03                                   │
│                  │                                                                          │
│                  │ Nota terakhir                                                            │
│                  │ No. nota         Pembeli          Jenis       Metode      Total          │
│                  │ ───────────────  ───────────────  ──────────  ──────────  ───────────    │
│                  │ TBN/202612/0031  TPQ Al-Hikmah    Lembaga     Transfer    7.618.968      │
│                  │ TBN/202612/0030  RPQ Merakurak    RPQ         Tunai       2.430.000      │
│                  │ TBN/202612/0029  Umum             Eceran      Tunai       187.500        │
│                  │ TBN/202612/0028  SD Muh. 1 Tuban  Lembaga     Transfer    1.206.000      │
│                  │ TBN/202612/0027  TPQ Nurul Iman   Lembaga     Tunai       984.300        │
│                  │                                                                          │
│                  │ Menampilkan 5 dari 14 nota bulan ini                     [Lihat semua →] │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Kartu metrik hanya boleh memakai angka yang berasal dari query laporan yang sama—tidak ada rumus paralel. Klik kartu membuka laporan terkait dengan filter yang sudah terisi. “Harga belum lengkap” khusus Admin; Pengurus hanya melihat jumlahnya tanpa tautan tindakan.

Grafik memakai satu warna aksen (emerald) tanpa gradien. Nilai sumbu ditampilkan langsung; tooltip menampilkan tanggal dan nilai penuh. Pada keadaan kosong, grafik diganti pesan “Belum ada penjualan pada periode ini” beserta tombol “Buka Kasir”.


- Kasir tidak melihat kartu laba, Dana Pembinaan, atau fee. Dashboard kasir hanya berisi transaksi miliknya hari ini.
- Angka nol ditampilkan sebagai `Rp0`, bukan tanda hubung.
- Semua tautan membawa filter periode aktif, tidak kembali ke default.


## W-03 — Kasir

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Kasir · Cabang Tuban                        F2 cari · F8 bayar · Bagus ▾ │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Kasir · Cabang Tuban                                  F8 bayar · Bagus ▾ │
│                  │                                                                          │
│   Dashboard      │ Katalog                     │Keranjang · 2 item      │Ringkasan          │
│ > Kasir          │ [ Cari / scan       ]       │TPQ Al-Hikmah ▾         │Subtotal           │
│   Produk         │ F2 · Ctrl K                 │────────────────────────│         7.365.600 │
│   Stok           │ Kategori: Semua ▾           │Tilawati 1              │Dana Pembinaan     │
│   Pelanggan      │ ────────────────────────────│200 × 8.100    1.620.000│           253.368 │
│   Laporan        │ Tilawati 1                  │Diskon —                │────────────────── │
│   Pengaturan     │ Rp 8.100 · stok 120         │Tilawati Peraga 1       │TOTAL              │
│                  │ Tilawati 2                  │150 × 39.900   5.985.000│         7.618.968 │
│ ──────────────── │ Rp 8.100 · stok 96          │Diskon 4%       -239.400│Tunai              │
│ Bagus            │ Tilawati Peraga 1           │────────────────────────│         7.700.000 │
│ Admin Cabang     │ Rp 39.900 · stok 84         │[ Tahan ]  [ Kosongkan ]│Kembali            │
│ [Keluar]         │ Tilawati PAUD               │                        │            81.032 │
│                  │ Rp 8.550 · stok 40          │Petunjuk: scan barcode  │────────────────── │
│                  │ Batik Santri                │atau tekan F2.          │[ F8  Bayar ]      │
│                  │ Rp 43.000 · stok 12         │                        │[ Cetak ]          │
│                  │ Seragam                     │                        │[ Simpan draft ]   │
│                  │ Rp 70.000 · stok 8          │                        │                   │
│                  │                                                                          │
│                  │ Dana Pembinaan otomatis (BR-05) · fee RPQ hanya untuk Admin              │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Layar kasir adalah layar terpadat dan paling sering dipakai. Tiga kolom: katalog (28), keranjang (24), ringkasan (18). Di 1366 px, kolom ringkasan tetap terlihat; di bawah 1100 px, ringkasan berubah menjadi panel bawah yang dapat dibuka.

Perilaku penting:

- Fokus otomatis kembali ke input scan setelah setiap penambahan barang.
- Mengetik 3 karakter pertama langsung menyaring katalog; hasil menampilkan harga tier aktif dan stok.
- Baris keranjang mengubah warna latar saat diskon qty berlaku, disertai label “Diskon 4% — qty > 120”.
- Angka total memakai `aria-live="polite"` agar pembaca layar mengumumkan perubahan.
- Tombol “Bayar” hanya aktif jika ada item dan pelanggan valid (Umum boleh default).
- Baris modal dan laba tidak pernah dirender untuk peran Kasir.



## W-04 — Pilih pelanggan

```text
┌──────────────────────────────────────────────────────────────┐
│ Pilih pelanggan                                     Esc      │
├──────────────────────────────────────────────────────────────┤
│ [ Cari nama / telepon...                    ]                │
│ [Umum]   [Lembaga]   [RPQ]                                   │
├──────────────────────────────────────────────────────────────┤
│Nama                      Kecamatan       RPQ                 │
│────────────────────────  ──────────────  ──────────────────  │
│TPQ Al-Hikmah             Semanding       RPQ Semanding       │
│TPQ Nurul Iman            Merakurak       RPQ Merakurak       │
│SD Muhammadiyah 1 Tuban   Palang          RPQ Palang          │
│TPQ Al-Falah              Jenu            RPQ Jenu            │
├──────────────────────────────────────────────────────────────┤
│ Dipilih: TPQ Al-Hikmah · Lembaga · Kec. Semanding            │
│ Tier LEMBAGA · Dana Pembinaan 3–5%                           │
│ Fee RPQ 5% (internal, hanya Admin): Rp368.280                │
├──────────────────────────────────────────────────────────────┤
│ [ Batal ]                              [ Pilih pelanggan ]   │
└──────────────────────────────────────────────────────────────┘
```

Dialog dibuka dari nama pelanggan di keranjang. Pencarian mencakup nama, instansi, telepon, dan kecamatan. Tab memfilter jenis; tab “Umum” berisi satu entri sistem “Umum” yang tidak perlu didaftarkan.

Setelah pelanggan dipilih, seluruh harga dihitung ulang dan diskon qty dievaluasi kembali. Jika ada baris yang harganya belum tersedia pada tier tersebut, baris ditandai merah dan tombol bayar nonaktif sampai Admin melengkapi harga.

Baris fee RPQ hanya tampil untuk Admin. Kasir hanya melihat “Tier LEMBAGA” dan total dana, tanpa nilai fee, sesuai matriks hak akses.



## W-05 — Pembayaran

```text
┌──────────────────────────────────────────────────────────┐
│ Pembayaran · Nota baru                           Esc     │
├──────────────────────────────────────────────────────────┤
│ Total tagihan                             Rp7.618.968    │
│                                                          │
│ Metode                                                   │
│ (•) Tunai        ( ) Transfer                            │
│                                                          │
│ Uang diterima                                            │
│ [ 7.700.000                      ]                       │
│ Kembalian                                    Rp81.032    │
│                                                          │
│ Rekening tujuan (jika transfer)                          │
│ [ Pilih rekening                 ▾]                      │
│                                                          │
│ Catatan (opsional)                                       │
│ [                                ]                       │
├──────────────────────────────────────────────────────────┤
│ [ Batal ]                          [ F8  Simpan & cetak ]│
└──────────────────────────────────────────────────────────┘
```

Dialog pembayaran muncul sebagai panel di atas keranjang dengan latar gelap 40%. Urutan yang benar: total selalu terlihat, metode di atas input, konsekuensi (kembalian) langsung dihitung.

Aturan tampilan:

- Rekening hanya muncul dan wajib saat metode Transfer; pilihan default kosong, bukan rekening pertama, untuk mencegah salah bank.
- Tombol simpan menampilkan “Menyimpan…” dan tidak dapat diklik dua kali.
- Jika stok berubah sejak item ditambahkan, muncul peringatan di atas total: “Stok Tilawati 1 tersisa 118; qty Anda 120.” Pengguna harus menyesuaikan sebelum menyimpan.
- Setelah berhasil, dialog berganti menjadi konfirmasi dengan nomor nota dan tiga aksi: Cetak A4, Cetak struk, Kirim WhatsApp. Aksi tidak boleh menutup nota sebelum nomor tampil.
- `Esc` menutup tanpa menyimpan dan mengembalikan fokus ke keranjang; ketik ulang tidak menghapus item.



## W-06 — Faktur & struk

```text
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│ [logo]  PESANTREN AL QUR'AN NURUL FALAH            FAKTUR PENJUALAN  │
│         CABANG TUBAN                                TBN/202612/0031  │
│         Jl. Samosir DD7, Perum Mondokan Santoso, Tuban               │
│         Telp. 0813-3072-1658 · official@tilawati.org                 │
│                                                                      │
│ Kepada                                       Tanggal   : 07/12/2026  │
│ TPQ Al-Hikmah                                     Kasir     : Bagus  │
│ Kec. Semanding, Tuban                             Termin    : Tunai  │
│ 0812-0000-0000                                    Status    : LUNAS  │
│                                                                      │
│ No Kode     Nama barang           Qty    Harga    Disc     Jumlah    │
│ ── ──────── ──────────────────── ──── ──────── ─────── ─────────     │
│ 1  TLW-001  Tilawati 1            200    8.100       —  1.620.000    │
│ 2  PRG-001  Tilawati Peraga 1     150   39.900      4%  5.745.600    │
│                                                                      │
│ Subtotal barang                                      7.365.600       │
│ Dana Pembinaan                                         253.368       │
│ TOTAL                                                7.618.968       │
│                                                                      │
│ Terbilang: tujuh juta enam ratus delapan belas ribu                  │
│ sembilan ratus enam puluh delapan rupiah                             │
│                                                                      │
│ Catatan: Barang yang sudah dibeli tidak dapat ditukar.               │
│                                                                      │
│ Penerima               Kasir                            Hormat kami  │
│                                                                      │
│                                                                      │
│ (..................)   ( Bagus )             ( .................. )  │
│                                                                      │
│                 SALINAN — dicetak 07/12/2026 14:25                   │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

Halaman faktur dirender sebagai dokumen HTML dengan `@page size: A4` dan margin 15 mm, lalu dicetak dari browser. Ukuran A5 memakai komponen yang sama dengan `@page size: A5` dan skala tabel yang lebih rapat; bukan layout terpisah yang bisa menyimpang.

Kolom “Disc” menampilkan persentase atau nominal singkat; rincian potongan ada di baris harga. Baris “Dana Pembinaan” wajib ada jika nilainya > 0. Label “SALINAN” hanya muncul pada cetak ulang, bukan pada cetak pertama.

### Struk thermal 58 mm / 80 mm



```text
┌────────────────────────────────┐
│      TILAWATI CABANG TUBAN     │
│    Jl. Samosir DD7, Mondokan   │
│      Telp. 0813-3072-1658      │
├────────────────────────────────┤
│TBN/202612/0031     07/12 14:22 │
│Kasir: Bagus                    │
│Pembeli: TPQ Al-Hikmah          │
├────────────────────────────────┤
│Tilawati 1                      │
│  200 x 8.100          1.620.000│
│Tilawati Peraga 1               │
│  150 x 39.900         5.985.000│
│  Disc 4%               -239.400│
├────────────────────────────────┤
│Subtotal               7.365.600│
│Dana Pembinaan           253.368│
│TOTAL                  7.618.968│
│Tunai                  7.700.000│
│Kembali                   81.032│
├────────────────────────────────┤
│          Terima kasih          │
│   Barang dibeli tidak dapat    │
│            ditukar             │
│                                │
└────────────────────────────────┘
```

58 mm = 32 karakter; 80 mm = 48 karakter. Nama barang maksimal dua baris, dipotong dengan elipsis di akhir. Total tidak boleh terpotong: jika ruang habis, struk berlanjut ke halaman berikutnya dengan header ringkas. Cetak struk tidak menampilkan harga modal atau fee RPQ.

Pengiriman WhatsApp membuka aplikasi dengan pesan berisi nomor nota, total, dan tautan faktur publik 30 hari. PDF diunduh terpisah dan dilampirkan manual; antarmuka tidak boleh mengklaim “terkirim otomatis”.



## W-07 — Daftar produk

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Produk & harga                                                 67 produk │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Produk & harga                     [ + Tambah produk ]   [ Impor Excel ] │
│                  │ [ Cari nama, SKU, atau barcode ]   Kategori: Semua ▾   Status: Aktif ▾   │
│   Dashboard      │                                                                          │
│   Kasir          │ SKU         Nama                      HET      RPQ      Lembaga   Stok   │
│ > Produk         │ ──────────  ────────────────────────  ───────  ───────  ────────  ─────  │
│   Stok           │ TLW-001     Tilawati 1                8.100    6.750    8.100     120    │
│   Pelanggan      │ TLW-002     Tilawati 2                8.100    6.750    8.100     96     │
│   Laporan        │ PRG-001     Tilawati Peraga 1         42.000   36.750   39.900    84     │
│   Pengaturan     │ PAUD-01     Tilawati PAUD             9.000    7.200    8.550     40     │
│                  │ SRG-01      Batik Santri (Hijau)      43.000   40.000   43.000    12     │
│ ──────────────── │ SRG-02      Sarung Tilawati (Santri)  70.000   67.000   70.000    8      │
│ Bagus            │                                                                          │
│ Admin Cabang     │ 67 produk · 3 belum lengkap · 2 nonaktif                                 │
│ [Keluar]         │ Baris 1–20 dari 67                                   [ ‹ ]  [ 1 ]  [ › ] │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Tabel adalah alat kerja Admin, bukan katalog. Harga modal (`CABANG`) tidak ditampilkan pada tabel ini agar tidak bocor ke layar bersama; rinciannya ada di halaman detail dengan izin Admin. Baris tanpa harga pada salah satu tier diberi penanda “Harga belum lengkap” di bawah nama, bukan warna baris penuh.

Aksi baris (muncul saat hover/fokus): Lihat, Ubah, Nonaktifkan. Tidak ada hapus permanen untuk produk yang sudah dipakai nota. “Impor Excel” membuka halaman pratinjau, bukan langsung menulis data.



## W-08 — Detail produk & harga

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Produk / Tilawati 1                                    Diubah 7 Des 2026 │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Produk / Tilawati 1                               [ Simpan ]   [ Batal ] │
│                  │ Informasi produk                                                         │
│   Dashboard      │ SKU *                [ TLW-001                    ]                      │
│   Kasir          │ Barcode              [ 8991234567890              ]                      │
│ > Produk         │ Nama *               [ Tilawati 1                 ]                      │
│   Stok           │ Kategori *           [ Buku                     ▾ ]                      │
│   Pelanggan      │ Satuan *             [ eks                      ▾ ]                      │
│   Laporan        │ Tipe *               [ Barang (berstok)         ▾ ]                      │
│   Pengaturan     │ Stok minimum         [ 5                          ]   Stok saat ini: 120 │
│                  │ Status               [ Aktif                    ▾ ]                      │
│ ──────────────── │                                                                          │
│ Bagus            │ Harga berlaku mulai 01/06/2026                      [ Riwayat harga ]    │
│ Admin Cabang     │ Tier            Harga         Berlaku         Diubah oleh                │
│ [Keluar]         │ ──────────────  ────────────  ──────────────  ────────────────           │
│                  │ HET             8.100         01/06/2026      Bagus                      │
│                  │ CABANG (modal)  5.580         01/06/2026      Bagus                      │
│                  │ RPQ             6.750         01/06/2026      Bagus                      │
│                  │ LEMBAGA         8.100         01/06/2026      Bagus                      │
│                  │                                                                          │
│                  │ Diskon kuantitas                                                         │
│                  │ Berlaku jika qty >    Tipe        Nilai         Aktif                    │
│                  │ ────────────────────  ──────────  ────────────  ────────                 │
│                  │ 2.000                 Persen      4%            Ya                       │
│                  │ [ + Tambah aturan diskon ]                                               │
│                  │                                                                          │
│                  │ Dana Pembinaan                                                           │
│                  │ Tipe [ Persen ▾ ]   Nilai [ 5 % ]   Dikenakan pada [ Lembaga ▾ ]         │
│                  │                                                                          │
│                  │ Panduan singkat                                                          │
│                  │ Isi minimal SKU, nama, kategori, satuan, dan harga HET.                  │
│                  │ Tier yang kosong tidak dapat dijual; kasir akan melihat pesan.           │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Halaman ini adalah satu-satunya tempat harga boleh diubah. Setiap penyimpanan membuat versi harga baru dengan tanggal berlaku; nota lama tidak tersentuh. Perubahan harga tercatat di audit dengan nilai sebelum/sesudah.

**Naik harga mandiri (Admin, tanpa developer):** ubah angka tier mana pun di tabel harga → pilih *berlaku mulai* → pratinjau "HET 8.100 → 8.500 (berlaku 01/01/2027)" → Simpan. Harga baru langsung dipakai nota berikutnya; nota lama tetap memakai harga saat terbit. Untuk banyak produk sekaligus, gunakan **Impor Excel** (W-07) yang memakai versi harga bertanggal yang sama.

Aturan tampilan:

- Field wajib ditandai `*`; pesan galat di bawah field.
- Harga kosong ditampilkan sebagai “Belum diisi” dengan aksi “Isi harga”, bukan `0`.
- “Riwayat harga” membuka panel samping berisi versi dan pengubah.
- Menonaktifkan produk tidak menghapus riwayat stok atau nota.
- Untuk tipe `jasa`, field stok dan diskon kuantitas disembunyikan.



## W-09 — Kartu stok

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Stok / Tilawati 1                                                120 eks │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Stok / Tilawati 1                                 [ Cetak ]   [ Ekspor ] │
│                  │ Saldo 120 eks · Minimum 5 · Status: Aman                                 │
│   Dashboard      │ Filter: 01/06/2026 – 07/12/2026        [ Semua mutasi ▾ ]                │
│   Kasir          │                                                                          │
│   Produk         │ Tanggal     Keterangan                           Masuk   Keluar  Sisa    │
│ > Stok           │ ──────────  ───────────────────────────────────  ──────  ──────  ─────── │
│   Pelanggan      │ 01/06/2026  Stok awal (ADJ-OPENING)              120     —       120     │
│   Laporan        │ 12/06/2026  Terima dari Pusat · TRM/202606/0012  96      —       216     │
│   Pengaturan     │ 18/06/2026  Jual · TBN/202606/0018               —       84      132     │
│                  │ 22/06/2026  Retur jual · RTR/202606/0002         2       —       134     │
│ ──────────────── │ 28/06/2026  Opname · OPN/202606/0001 (rusak 2)   —       3       131     │
│ Bagus            │ 07/12/2026  Jual · TBN/202612/0031               —       200     -69     │
│ Admin Cabang     │                                                                          │
│ [Keluar]         │ Catatan: sisa pada baris terakhir negatif hanya untuk ilustrasi;         │
│                  │ aplikasi memblokir transaksi yang membuat stok negatif.                  │
│                  │                                                                          │
│                  │ Menampilkan 6 dari 42 mutasi                              [ Muat lagi ]  │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Kartu stok harus menampilkan lima kolom yang sama dengan kartu fisik: Tanggal, Keterangan, Masuk, Keluar, Sisa. Keterangan selalu memuat jenis mutasi dan nomor dokumen agar dapat ditelusuri ke nota, penerimaan, retur, atau opname.

Angka sisa adalah hasil running balance dari ledger, bukan kolom yang diedit. Baris opname menampilkan alasan penyesuaian. Ekspor mengikuti filter aktif.



## W-10 — Penerimaan barang dari Pusat

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Stok / Penerimaan                                                   Draf │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Stok / Penerimaan                                   Draf tersimpan 14:02 │
│                  │ Nomor    TRM/202612/0003            Tanggal  [ 07/12/2026 ]              │
│   Dashboard      │ Asal     [ Pusat — Nurul Falah Surabaya       ▾ ]                        │
│   Kasir          │ Catatan  [ Kiriman mingguan                   ]                          │
│   Produk         │                                                                          │
│ > Stok           │ Barang                        Qty     Harga beli  Subtotal               │
│   Pelanggan      │ ────────────────────────────  ──────  ──────────  ────────────           │
│   Laporan        │ Tilawati 1                    100     5.580       558.000                │
│   Pengaturan     │ Tilawati Peraga 1             24      33.600      806.400                │
│                  │ Batik Santri (Hijau)          10      36.000      360.000                │
│ ──────────────── │ [ + Tambah barang ]                                                      │
│ Bagus            │                                                                          │
│ Admin Cabang     │ Total 3 baris · 134 unit                    Rp1.724.400                  │
│ [Keluar]         │                                                                          │
│                  │ [ Simpan draf ]                    [ Posting penerimaan ]                │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Penerimaan adalah satu-satunya jalur penambahan stok dari Pusat. Harga beli default diambil dari harga `CABANG` yang berlaku; jika diubah, alasan wajib diisi dan perubahan tercatat. Posting membuat satu mutasi `IN_PURCHASE` per baris dengan nomor dokumen yang sama.

Setelah posting, halaman berubah menjadi ringkasan dengan tautan “Lihat kartu stok” dan “Cetak bukti penerimaan”. Draf dapat ditinggalkan dan dilanjutkan; hanya satu draf aktif per pengguna.



## W-11 — Opname

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Stok / Opname                                                       Draf │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Stok / Opname                                     OPN/202612/0001 · Draf │
│                  │ Tanggal 07/12/2026   Petugas Bagus   [ Mulai hitung ]                    │
│   Dashboard      │ Isi qty fisik. Selisih dihitung otomatis; alasan wajib jika selisih ≠ 0. │
│   Kasir          │                                                                          │
│   Produk         │ Barang                       Sistem  Fisik   Selisih  Alasan             │
│ > Stok           │ ───────────────────────────  ──────  ──────  ───────  ────────────────── │
│   Pelanggan      │ Tilawati 1                   120     117     -3       Rusak saat kirim   │
│   Laporan        │ Tilawati 2                   96      96      0        —                  │
│   Pengaturan     │ Tilawati Peraga 1            84      85      +1       Salah hitung       │
│                  │ Tilawati PAUD                40                                          │
│ ──────────────── │                                                                          │
│ Bagus            │ 3 dari 67 baris diisi · 1 baris belum dihitung                           │
│ Admin Cabang     │ Selisih nilai: -Rp16.740                                                 │
│ [Keluar]         │                                                                          │
│                  │ [ Simpan draf ]                         [ Posting opname ]               │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Opname adalah proses yang paling rawan. Karena itu:

- Hanya satu sesi draf per hari; sesi yang sudah diposting terkunci.
- Qty fisik kosong dianggap belum dihitung, bukan nol.
- Baris dengan selisih ≠ 0 membutuhkan alasan sebelum posting.
- Posting menampilkan dialog konfirmasi berisi jumlah baris, total selisih unit, dan dampak nilai.
- Setelah posting, semua baris dengan selisih menghasilkan mutasi `ADJ_OPNAME`; baris tanpa selisih tidak.
- Di tablet, kolom “Fisik” memakai keyboard angka dan tabel dapat digulir horizontal.



## W-12 — Pelanggan & RPQ

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Pelanggan & RPQ                                             38 pelanggan │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Pelanggan & RPQ                                   [ + Tambah pelanggan ] │
│                  │ [ Cari nama, instansi, telepon ]     [Umum]  [Lembaga]  [RPQ]            │
│   Dashboard      │                                                                          │
│   Kasir          │ Nama                    Kecamatan      RPQ             Telepon           │
│   Produk         │ ──────────────────────  ─────────────  ──────────────  ─────────────     │
│   Stok           │ TPQ Al-Hikmah           Semanding      RPQ Semanding   0812-1111         │
│ > Pelanggan      │ TPQ Nurul Iman          Merakurak      RPQ Merakurak   0812-2222         │
│   Laporan        │ SD Muh. 1 Tuban         Palang         RPQ Palang      0812-3333         │
│   Pengaturan     │ RPQ Semanding           Semanding      —               0812-4444         │
│                  │                                                                          │
│ ──────────────── │ Rekap fee RPQ — Desember 2026                                            │
│ Bagus            │ Kecamatan        Nota   Basis         Fee          Status                │
│ Admin Cabang     │ ───────────────  ─────  ────────────  ───────────  ────────────────      │
│ [Keluar]         │ Semanding        4      12.460.000    623.000      Belum diserahkan      │
│                  │ Merakurak        2      5.320.000     266.000      Sudah 05/12           │
│                  │                                                                          │
│                  │ Total fee Desember: Rp1.284.900                    [ Unduh rekap ]       │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Halaman ini menggabungkan dua hal yang saling terkait: master pelanggan dan kewajiban fee RPQ. Tab “Lembaga” menampilkan kecamatan dan RPQ wilayah; tab “RPQ” menampilkan kontak pengurus dan tarif fee.

Saat memilih Lembaga di kasir, sistem membaca relasi kecamatan → RPQ aktif. Jika tidak ada RPQ, fee tidak dibuat. Tarif default 5%, dapat diubah per RPQ, tetapi perubahan tidak berlaku surut.

Untuk Pengurus, halaman ini bersifat baca-saja dan tombol “Tandai sudah diserahkan” disembunyikan.



## W-13 — Laporan

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Laporan                                                         Des 2026 │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Laporan / Laba kotor                                            Des 2026 │
│                  │                                                                          │
│   Dashboard      │ Laporan           │Laba kotor                               [ Ekspor ▾ ] │
│   Kasir          │ ──────────────    │01/12/2026–07/12/2026   Semua ▾   [ Terapkan ]        │
│   Produk         │ > Laba kotor      │                                                      │
│   Stok           │   Penjualan harian│Nota         Item                  Qty    Laba        │
│   Pelanggan      │   Rekap rekening  │───────────  ────────────────────  ─────  ──────────  │
│ > Laporan        │   Dana Pembinaan  │TBN/0031     Tilawati 1            200    504.000     │
│   Pengaturan     │   Fee RPQ         │TBN/0031     Tilawati Peraga 1     150    705.600     │
│                  │   Barang terlaris │TBN/0030     Tilawati 3            120    262.800     │
│ ──────────────── │   Stok minimum    │TBN/0030     Kitabati 1            80     176.000     │
│ Bagus            │   Kartu stok      │TBN/0029     Tilawati PAUD         15     40.500      │
│ Admin Cabang     │                   │                                                      │
│ [Keluar]         │                   │Subtotal barang                       7.365.600       │
│                  │                   │Laba kotor                            1.209.600       │
│                  │                   │Margin                                    16,4%       │
│                  │                   │Fee RPQ                                 368.280       │
│                  │                   │Laba setelah fee                        841.320       │
│                  │                                                                          │
│                  │ Nota batal dan retur sudah dikeluarkan dari perhitungan.                 │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Laporan memakai satu kerangka: filter di atas, tabel di tengah, total di bawah. Tidak ada grafik di halaman laporan operasional; grafik hanya di dashboard.

Aturan tampilan:

- Angka total selalu terlihat tanpa menggulir (sticky footer pada tabel panjang).
- “Ekspor” menghasilkan CSV dan XLSX dengan filter yang sama; nama file memuat jenis laporan dan periode.
- Nota batal tidak dihitung; retur mengurangi nilai dan qty sesuai qty retur.
- Margin ditampilkan satu desimal; jangan menampilkan pecahan lebih dari itu.
- Pengurus dapat mengekspor; Kasir tidak dapat membuka laporan ini.
- Pada layar ponsel (`< 768 px`), tabel laporan berubah menjadi daftar kartu per baris dengan footer ringkasan sticky di bawah (lihat W-16).



## W-14 — Pengaturan & pengguna

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Pengaturan                                                         Admin │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Pengaturan                                  Perubahan tersimpan otomatis │
│                  │ Profil   Faktur   Rekening   Harga   Pengguna   Audit                    │
│   Dashboard      │ ──────────────────────────────────────────────────────────────────────── │
│   Kasir          │ Rekening bank                                      [ + Tambah rekening ] │
│   Produk         │ Bank      Nomor                Atas nama             Status              │
│   Stok           │ ────────  ───────────────────  ────────────────────  ────────            │
│   Pelanggan      │ BRI       0123-01-000000-30-1  Nurul Falah           Aktif               │
│   Laporan        │ BSI       7000000000           Nurul Falah           Aktif               │
│ > Pengaturan     │ Mandiri   1400000000000        Nurul Falah           Aktif               │
│                  │                                                                          │
│ ──────────────── │ Pengguna                                           [ + Tambah pengguna ] │
│ Bagus            │ Nama              Email                       Peran       Status         │
│ Admin Cabang     │ ────────────────  ──────────────────────────  ──────────  ────────       │
│ [Keluar]         │ Bagus             bagus@tilawati.org          Admin       Aktif          │
│                  │ Siti              siti@tilawati.org           Kasir       Aktif          │
│                  │ Pengurus          pengurus@tilawati.org       Pengurus    Aktif          │
│                  │                                                                          │
│                  │ Audit terakhir                                                           │
│                  │ 14:22  Bagus   menerbitkan nota TBN/202612/0031                          │
│                  │ 14:10  Bagus   mengubah harga LEMBAGA Tilawati 1: 8.100 → 8.300          │
│                  │ 13:58  Siti    gagal login (2/5)                                         │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Pengaturan dibagi menjadi enam tab. Tab “Rekening” dan “Pengguna” adalah yang paling sering dipakai; tab “Audit” hanya-baca.

Aturan:

- Menonaktifkan rekening tidak menghapusnya dari nota lama.
- Admin tidak dapat menonaktifkan akunnya sendiri.
- Perubahan harga dan peran meminta konfirmasi dan langsung masuk audit.
- Kata sandi tidak pernah ditampilkan; reset menghasilkan tautan sekali pakai.
- Perubahan yang berdampak pada uang (tarif fee, tier Dana Pembinaan) menampilkan penjelasan dampak sebelum disimpan.



## W-15 — Keadaan antarmuka

```text
Keadaan antarmuka                         Contoh

┌──────────────────────────────────┐  ┌──────────────────────────────────┐
│                                  │  │ ! Stok tidak cukup               │
│           [ikon nota]            │  │                                  │
│                                  │  │ Tilawati 1 tersisa 3 eks,        │
│   Belum ada transaksi hari ini   │  │ qty Anda 5. Kurangi qty atau     │
│      Mulai dari Kasir untuk      │  │ terima barang masuk lebih dulu.  │
│   mencatat penjualan pertama.    │  │                                  │
│                                  │  │ [ Sesuaikan qty ]                │
│          [ Buka Kasir ]          │  │                                  │
│                                  │  │                                  │
│                                  │  │                                  │
└──────────────────────────────────┘  └──────────────────────────────────┘

┌──────────────────────────────────┐  ┌──────────────────────────────────┐
│ ▒▒▒▒▒▒▒▒▒▒        ▒▒▒▒           │  │ Batalkan nota?                   │
│ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒    ▒▒▒▒▒▒         │  │                                  │
│ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒  ▒▒▒▒▒▒▒        │  │ TBN/202612/0031 · Rp7.618.968    │
│ ▒▒▒▒▒▒▒▒▒▒        ▒▒▒▒           │  │ Stok 350 eks akan dikembalikan.  │
│ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒    ▒▒▒▒▒▒         │  │ Nomor nota tidak dapat dipakai   │
│ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒  ▒▒▒▒▒▒▒        │  │ ulang.                           │
│                                  │  │                                  │
│ Memuat data produk…              │  │ Alasan *                         │
│                                  │  │ [ Salah pilih pelanggan        ] │
│                                  │  │                                  │
│                                  │  │ [ Kembali ]    [ Batalkan nota ] │
│                                  │  │                                  │
│                                  │  │                                  │
└──────────────────────────────────┘  └──────────────────────────────────┘

Keadaan kosong, galat, memuat, dan konfirmasi memakai lebar yang sama
dengan konten yang digantikannya agar layout tidak melompat.
```

Empat keadaan ini wajib ada di setiap layar yang mengambil data. Skeleton berbentuk baris tabel, bukan spinner penuh layar. Galat validasi tampil di bawah field; galat sistem memakai panel dengan ID kejadian dan jaminan “data tidak berubah”.

Dialog konfirmasi destruktif selalu memuat: objek, dampak stok/uang, dan alasan wajib. Tombol destruktif berada di kanan, berwarna bahaya, dan labelnya spesifik (“Batalkan nota”), bukan “OK”.



### Keadaan khusus

| Keadaan | Perilaku |
|---|---|
| Memuat daftar | 8 baris skeleton; filter tetap aktif |
| Memuat aksi | Tombol berubah teks (“Menyimpan…”), spinner 16 px, nonaktif |
| Kosong | Ikon garis, satu kalimat penjelas, satu aksi utama |
| Galat jaringan | Banner atas “Koneksi terputus. Data belum tersimpan.” + tombol Coba lagi |
| Sesi habis | Dialog login ulang; keranjang dipulihkan |
| Tidak berizin | Halaman 403 dengan tautan kembali ke Dashboard |
| Cetak gagal | Instruksi mengizinkan pop-up; tautan buka di tab baru |
| Stok berubah | Peringatan inline sebelum simpan, bukan setelah nota terbit |


## Responsif

| Lebar | Perilaku |
|---|---|
| ≥ 1440 px | Kasir tiga kolom penuh; tabel menampilkan semua kolom |
| 1280–1439 px | Kasir tiga kolom; ringkasan 18 karakter; tabel tetap |
| 1024–1279 px | Sidebar menyusut menjadi ikon; kasir dua kolom + panel ringkasan bawah |
| 768–1023 px | Sidebar drawer; kasir satu kolom dengan keranjang sebagai panel; tabel horizontal scroll |
| < 768 px | **Mobile-first untuk Pengurus & Pemilik Saham (360–430 px):** bottom nav 4 item (Pengurus: Dashboard, Laporan, Stok, Lainnya; Pemilik: Keuntungan, Tabel, Akun), kartu metrik 1 kolom, daftar nota/laporan/pemilik berbentuk kartu tanpa gulir horizontal, target sentuh ≥ 44 px. Kasir tidak ditujukan untuk ponsel (tampilkan banner saran buka di laptop). |


Aplikasi ini menggunakan **dua pola perangkat**: Kasir dan Admin bekerja **desktop-first** di laptop/PC dengan scanner USB dan printer, sedangkan **Pengurus dan Pemilik Saham bekerja mobile-first** di ponsel 360–430 px untuk memantau penjualan, laba, stok, fee RPQ, laba bersih, dan pembagian saham. Halaman baca tidak boleh memaksa pinch-zoom atau gulir horizontal di ponsel.

Prinsip responsif: **jangan menyembunyikan aksi utama**. Jika kolom ringkasan disembunyikan, tombol “Bayar” pindah ke bar bawah yang lengket.



### Tablet opname (768 px)

```text
┌────────────────────────────────────────┐
│ Opname · OPN/202612/0001      [Simpan] │
├────────────────────────────────────────┤
│ Tilawati 1                             │
│ Sistem 120 · Fisik [ 117 ] · -3        │
│ Alasan [ Rusak saat kirim            ] │
├────────────────────────────────────────┤
│ Tilawati 2                             │
│ Sistem 96  · Fisik [  96 ] · 0         │
├────────────────────────────────────────┤
│ [ < Sebelumnya ]      [ Berikutnya > ] │
└────────────────────────────────────────┘
```

Pada tablet, opname berubah menjadi kartu per barang dengan input fisik besar dan keyboard angka. Ini lebih cepat daripada tabel yang digulir horizontal dan mengurangi salah ketik.



## W-16 — Tampilan ponsel Pengurus (390 px)

### Dashboard Pengurus (390 px)

```text
┌───────────────────────────────────────┐
│ [logo] Tilawati Tuban      Des 2026 ▾ │
├───────────────────────────────────────┤
│ Dashboard · Pengurus                  │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ Penjualan hari ini                │ │
│ │ Rp0 · 0 nota                      │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Laba kotor Desember               │ │
│ │ Rp4.820.400          margin 18,2% │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Dana Pembinaan       Fee RPQ      │ │
│ │ Rp812.400            Rp1.284.900  │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Laba bersih Q4        Hak Anda    │ │
│ │ Rp10.000.000         Rp3.125.000  │ │
│ └───────────────────────────────────┘ │
│                                       │
│ Perlu perhatian                       │
│ • 4 produk di bawah stok minimum      │
│ • Fee RPQ 6 kecamatan tertunda        │
│                                       │
│ Nota terakhir              [Semua →]  │
│ ┌───────────────────────────────────┐ │
│ │ TBN/202612/0031         TRANSFER  │ │
│ │ TPQ Al-Hikmah · Lembaga           │ │
│ │ 07/12/2026            Rp7.618.968 │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ TBN/202612/0030            TUNAI  │ │
│ │ RPQ Merakurak · RPQ               │ │
│ │ 06/12/2026            Rp2.430.000 │ │
│ └───────────────────────────────────┘ │
├───────────────────────────────────────┤
│ [Dash]   [Laporan]  [Stok]  [Lainnya] │
└───────────────────────────────────────┘
```

### Laporan Laba kotor di ponsel (390 px)

```text
┌───────────────────────────────────────┐
│ ‹ Laporan / Laba kotor     [Ekspor ▾] │
├───────────────────────────────────────┤
│ [ 01/12/2026–07/12/2026 ]  [Filter ▾] │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ TBN/0031 · Tilawati 1             │ │
│ │ 200 eks            Laba Rp504.000 │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ TBN/0031 · Tilawati Peraga 1      │ │
│ │ 150 eks            Laba Rp705.600 │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ TBN/0030 · Tilawati 3             │ │
│ │ 120 eks            Laba Rp262.800 │ │
│ └───────────────────────────────────┘ │
├───────────────────────────────────────┤
│ Subtotal      Rp7.365.600  Margin 16,4%│
│ Laba kotor    Rp1.209.600             │
│ Fee RPQ        -Rp368.280             │
│ Laba bersih     Rp841.320             │
└───────────────────────────────────────┘
```

### Menu Lainnya (390 px, baca-saja untuk Pengurus)

```text
┌───────────────────────────────────────┐
│ Lainnya · Pengurus                    │
├───────────────────────────────────────┤
│ > Pelanggan & Fee RPQ      (baca)   › │
│ > Produk & Harga           (baca)   › │
│ > Keuangan: Buku kas       (baca)   › │
│ > Pengaturan & Rekening    (baca)   › │
│ > Jejak Audit              (baca)   › │
│                                       │
│ ───────────────────────────────────── │
│ Pengurus · pengurus@tilawati.org      │
│ [ Keluar ]                            │
├───────────────────────────────────────┤
│ [Dash]   [Laporan]  [Stok]  [Lainnya] │
└───────────────────────────────────────┘
```

Aturan tampilan ponsel Pengurus:

- Navigasi bawah (bottom nav) 4 item setinggi 56 px dengan area sentuh minimal 44×44 px per item dan safe-area padding.
- Tidak ada gulir horizontal pada dashboard, daftar nota, kartu stok, laporan, fee RPQ, maupun jejak audit.
- Detail nota terbuka sebagai halaman penuh dengan tombol bagikan/WhatsApp dan cetak PDF; harga modal (`CABANG`) tetap hanya tampil untuk Admin/Pengurus sesuai matriks akses.
- Jejak audit di menu `Lainnya` bersifat baca-saja (filter tanggal & pengguna, tanpa aksi ubah).

---

## W-17 — Pengeluaran

| | |
|---|---|
| Tujuan | Mencatat pengeluaran operasional yang mengurangi laba bersih periode. |
| Pengguna | Admin (catat/void); Pengurus (baca). |
| Aksi utama | `+ Catat pengeluaran`. |
| Masuk dari | Sidebar "Keuangan › Pengeluaran"; kartu laba bersih di dashboard. |

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Keuangan / Pengeluaran                                    2026-Q4 ▾       │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Pengeluaran                       [ + Catat pengeluaran ]   [ Ekspor ▾ ]  │
│                  │ [ Cari keterangan ]    Kategori: Semua ▾    Status: Semua ▾               │
│   Dashboard      │                                                                          │
│   Kasir          │ Tanggal     Kategori            Keterangan              Nominal   Status │
│   Produk         │ ──────────  ──────────────────  ──────────────────────  ────────  ────── │
│   Stok           │ 07/12/2026  Gaji                Gaji kasir Desember     3.500.000  DIPOST │
│   Pelanggan      │ 06/12/2026  Operasional         Listrik & air Des      420.000    DIPOST │
│   Laporan        │ 05/12/2026  Pembelian Pusat     Kiriman kitab Tilawati  2.100.000  DIPOST │
│ > Keuangan       │ 04/12/2026  Transport           Ongkir kirim Tuban       185.000    DIPOST │
│     Pengeluaran  │ 03/12/2026  Fee RPQ             Fee Semanding Nov       623.000    VOID   │
│     Buku kas     │                                                                    (salah) │
│     Keuntungan   │                                                                          │
│   Pengaturan     │ Total pengeluaran Q4 (posted)                        16.705.000           │
│ ──────────────── │ Menampilkan 5 dari 42 baris                              [ ‹ ] [ 1 ] [ › ] │
│ Bagus            │                                                                          │
│ Pemilik saham    │                                                                          │
│ [Keluar]         │                                                                          │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Form catat (dialog 560 px):

```text
┌──────────────────────────────────────────────────────┐
│ Catat pengeluaran                              Esc   │
├──────────────────────────────────────────────────────┤
│ Tanggal *            [ 07/12/2026           ]        │
│ Kategori *           [ Gaji                ▾ ]        │
│ Keterangan *         [ Gaji kasir Desember   ]        │
│ Nominal *            [ Rp 3.500.000          ]        │
│ Metode *             [ BRI                 ▾ ]        │
│ Bukti                [ Unggah bukti (opsional) ]     │
│                                                      │
│ Pengeluaran ini mengurangi laba bersih 2026-Q4.      │
├──────────────────────────────────────────────────────┤
│ [ Batal ]              [ Simpan draf ]  [ Posting ]  │
└──────────────────────────────────────────────────────┘
```

Aturan tampilan:

- Aksi baris: `Posting`, `Batalkan` (void), `Ubah` (hanya draf). Tidak ada `Hapus`.
- Baris `VOID` tampil redup dengan alasan di tooltip; tetap terlihat untuk jejak.
- Periode `closed` memberi banner "Periode 2026-Q3 sudah ditutup" dan menonaktifkan tombol catat.
- Untuk Pengurus, tombol `+ Catat pengeluaran` dan aksi baris disembunyikan.

---

## W-18 — Buku Kas

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Keuangan / Buku kas                         01/10/2026–31/12/2026 ▾      │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Buku kas                                                     [ Ekspor ▾ ] │
│                  │ Saldo: Tunai 2.140.000 · BRI 8.720.000 · BSI 3.500.000 · Mandiri 1.100.000 │
│   Dashboard      │ [ Cari ]   Metode: Semua ▾   Jenis: Semua ▾                              │
│   Kasir          │                                                                          │
│   Produk         │ Tanggal     Keterangan                           Metode    Masuk      Keluar     │
│   Stok           │ ──────────  ───────────────────────────────────  ────────  ────────   ────────   │
│   Pelanggan      │ 01/12/2026  Penjualan TBN/202612/0021            BRI       2.430.000      —      │
│   Laporan        │ 02/12/2026  Penjualan TBN/202612/0022            Tunai       187.500      —      │
│ > Keuangan       │ 03/12/2026  Fee RPQ Semanding Nov (VOID)         BSI            —     623.000     │
│     Pengeluaran  │ 04/12/2026  Ongkir kirim Tuban                   Tunai          —     185.000     │
│     Buku kas     │ 05/12/2026  Kiriman kitab dari Pusat             BRI            —   2.100.000     │
│     Keuntungan   │ 06/12/2026  Listrik & air Desember               BSI            —     420.000     │
│   Pengaturan     │                                                                          │
│ ──────────────── │ Ringkasan                                                               │
│ Bagus            │ Masuk  12.480.000   ·   Keluar  6.928.000   ·   Saldo  5.552.000        │
│ Pemilik saham    │                                                                          │
│ [Keluar]         │ Nota batal tidak dihitung. Retur mengurangi pemasukan sesuai nilai.      │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

- Satu baris per kejadian kas; pemasukan dari penjualan dibuat otomatis, pengeluaran dari W-17.
- Saldo berjalan per metode dihitung server; tidak ada kolom yang dapat diedit.
- Pengurus & Pemilik hanya melihat ringkasan; rincian pelanggan tidak ditampilkan ke Pemilik.

---

## W-19 — Keuntungan & pembagian saham

```text
┌──────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ [logo] Tilawati  │ Keuangan / Keuntungan                                       2026-Q4 ▾      │
│ POS · Cabang     ├──────────────────────────────────────────────────────────────────────────┤
│ ──────────────── │ Keuntungan & pembagian            Periode 2026-Q4   Status: DIHITUNG      │
│                  │                                                                          │
│   Dashboard      │ Omzet penjualan neto                                        90.000.000     │
│   Kasir          │ − HPP                                                       62.000.000     │
│   Produk         │ = Laba kotor                                                28.000.000     │
│   Stok           │ − Pengeluaran posted                                        18.000.000     │
│   Pelanggan      │ = Laba bersih (dibagi 100%)                                  10.000.000     │
│   Laporan        │                                                                          │
│ > Keuangan       │ Tabel pemilik saham (terbuka)                            [ Cetak ]        │
│     Pengeluaran  │ Nama              Lembar   Porsi     Hak          Status                  │
│     Buku kas     │ ────────────────  ──────  ────────  ───────────  ────────────────────    │
│     Keuntungan   │ Nurokhim            10     31,25%   3.125.000     DIBAYAR 12/12           │
│   Pengaturan     │ Bagus AR            10     31,25%   3.125.000     DIBAYAR 12/12           │
│ ──────────────── │ Saiful               3      9,375%    937.500     DIHITUNG                │
│ Bagus            │ Mubin                3      9,375%    937.500     DIHITUNG                │
│ Pemilik saham    │ Fathoni              3      9,375%    937.500     DIHITUNG                │
│ [Keluar]         │ Mustaghfiroh         3      9,375%    937.499     DIHITUNG                │
│                  │ TOTAL               32    100,00%  10.000.000                             │
│                  │                                                                          │
│                  │ [ Tutup periode 2026-Q4 ]        [ Tandai terpilih dibayar ]            │
└──────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Nama pemilik pada contoh memakai urutan gambar saham; penyeimbang Rp1 diberikan ke
Mustaghfiroh (pemilik terakhir dalam urutan abjad) agar total tepat Rp10.000.000.

Aturan tampilan:

- Sebelum tutup: tombol `Tutup periode` aktif; setelah tutup, tombol menjadi nonaktif dan muncul "Periode 2026-Q4 sudah ditutup".
- "Tandai terpilih dibayar" membuka dialog 480 px: tanggal, metode, catatan; tindakan diaudit.
- `Σ hak` di footer harus sama dengan laba bersih; selisih pembulatan sudah menjadi baris penyeimbang.
- Jika laba bersih negatif, seluruh hak `Rp0`, status periode `RUGI`, dan banner "Laba bersih periode ini negatif. Tidak ada pembagian; modal saham tidak terpengaruh."
- Peran Pemilik Saham tidak melihat tombol tutup/dibayar, hanya tabel & detailnya.

---

## W-20 — Ponsel Pemilik Saham (390 px)

```text
┌───────────────────────────────────────┐
│ [logo] Tilawati Tuban     2026-Q4 ▾    │
├───────────────────────────────────────┤
│ Keuntungan Saya · Pemilik             │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ Laba bersih 2026-Q4               │ │
│ │ Rp10.000.000                      │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Hak Anda (10 lembar · 31,25%)     │ │
│ │ Rp3.125.000        [DIBAYAR]      │ │
│ └───────────────────────────────────┘ │
│                                       │
│ Rincian perhitungan                   │
│ Omzet penjualan   Rp90.000.000        │
│ − HPP             Rp62.000.000        │
│ = Laba kotor      Rp28.000.000        │
│ − Pengeluaran     Rp18.000.000        │
│ = Laba bersih     Rp10.000.000        │
│                                       │
│ Pembagian (6 pemilik, terbuka)        │
│ ┌───────────────────────────────────┐ │
│ │ Nurokhim    10 · 31,25%           │ │
│ │ Rp3.125.000            DIBAYAR    │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Bagus AR    10 · 31,25%           │ │
│ │ Rp3.125.000            DIBAYAR    │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Saiful      3 · 9,375%            │ │
│ │ Rp937.500              DIHITUNG   │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ Mustaghfiroh  3 · 9,375%          │ │
│ │ Rp937.499              DIHITUNG   │ │
│ └───────────────────────────────────┘ │
│ ⋮ (2 kartu lain: Mubin, Fathoni)      │
├───────────────────────────────────────┤
│ [Keuntungan]  [Tabel]  [Akun]         │
└───────────────────────────────────────┘
```

Aturan tampilan ponsel pemilik:

- Tabel 6 pemilik berubah menjadi kartu bertumpuk; tidak ada gulir horizontal.
- `bottom nav` 3 item (Keuntungan, Tabel, Akun), area sentuh ≥ 44 px.
- Rincian omzet − HPP − pengeluaran selalu terlihat agar angka hak dapat diperiksa.
- Status pembayaran memakai lencana teks + warna (`DIBAYAR` / `DIHITUNG`), bukan warna saja.
- Tidak ada akses ke Kasir, Pengeluaran, atau tautan ubah apa pun.

---

## Peta keyboard

| Tombol | Konteks | Aksi |
|---|---|---|
| `F2` / `Ctrl K` | Kasir | Fokus ke pencarian/scan |
| `Enter` | Input scan | Tambah barang; jika pelanggan belum dipilih, buka dialog pelanggan |
| `F4` | Keranjang | Buka editor diskon baris |
| `F8` | Kasir | Buka pembayaran |
| `Esc` | Dialog | Tutup tanpa menyimpan |
| `Delete` | Baris keranjang | Hapus baris dengan konfirmasi singkat |
| `Alt + →` | Wizard | Langkah berikutnya |
| `Ctrl P` | Faktur | Cetak |
| `Ctrl Shift Z` | Meja kasir | Tidak dipakai; tidak ada undo transaksi |


Semua shortcut harus ditampilkan di tooltip dan halaman bantuan. Shortcut tidak boleh berjalan saat fokus berada di dalam input teks, kecuali `Esc` dan `F8`.



## Spesifikasi cetak

| Dokumen | Halaman | Margin | Catatan |
|---|---|---|---|
| Faktur penjualan | A4 portrait | 15 mm | Logo hitam, tabel 7 kolom, tanda tangan |
| Faktur ringkas | A5 portrait | 12 mm | Kolom lebih rapat; dana & total tetap |
| Struk | 58 mm (32 karakter) | 2 mm | Font 9 pt, nama 2 baris |
| Struk | 80 mm (48 karakter) | 3 mm | Font 10 pt, nama 2 baris |
| Laporan | A4 landscape | 12 mm | Periode & pencetak di footer |
| Bukti penerimaan | A5 portrait | 12 mm | Nomor dokumen & qty |
| Laporan keuangan triwulan | A4 portrait | 15 mm | Omzet − HPP − pengeluaran = laba bersih + tabel pembagian 6 pemilik & status |


Cetak memakai `window.print()` dengan stylesheet `@media print`. Sidebar, tombol, dan navigasi disembunyikan; hanya dokumen yang tercetak. Nomor halaman muncul untuk dokumen lebih dari satu halaman. Warna tidak diperlukan untuk membaca; semua status penting juga berupa teks.

Uji wajib sebelum go-live: satu nota 2 baris, satu nota 20 baris, satu nota dengan retur, dan satu struk 58 mm pada printer cabang.



## Pemeriksaan konsistensi antar-layar

| Elemen | Aturan lintas layar |
|---|---|
| Posisi aksi utama | Kanan atas pada halaman; kanan bawah pada dialog |
| Tombol batal | Selalu di kiri aksi utama, label “Batal” atau “Kembali” |
| Format uang | `Rp1.234.567` di teks; `1.234.567` di tabel |
| Format tanggal | `07/12/2026`; waktu `14:22` |
| Nama nota | `TBN/202612/0031`, monospace, tidak dipotong |
| Status | Teks + titik warna, bukan warna saja |
| Tabel pemilik saham | Terbuka kepada semua pemilik yang login; nama, lembar, porsi, hak, status |
| Pembagian | Porsi per lembar ÷ 32; Σ hak = laba bersih (penyeimbang bila perlu) |
| Nada bahasa | “Anda”, kalimat perintah singkat, tanpa istilah teknis |
| Lebar dialog | Form 560 px, konfirmasi 480 px, pilih pelanggan 640 px |


Wireframe ini tidak mengatur warna, tipografi, bayangan, atau radius. Semua keputusan tersebut ada di `design_system.md` dan harus dipakai bersama dokumen ini.
