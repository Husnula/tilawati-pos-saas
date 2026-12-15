# Panduan Impor Produk & Harga — Tilawati POS Cabang Tuban

Template ini dipakai Admin untuk:

- menambah barang baru yang belum ada di Excel harga;
- mengubah harga (naik/turun) tanpa menghubungi developer;
- memperbarui banyak harga sekaligus dalam satu file.

## Berkas

| Berkas | Isi | Dipakai untuk |
|---|---|---|
| `template-impor-produk.csv` | 67 SKU lengkap dari `DAFTAR HARGA ... per JUNI 2026.xlsx` | Contoh nyata & titik awal impor pertama |
| `template-impor-produk-kosong.csv` | Hanya baris judul | Diisi Admin untuk barang baru / ubah harga |

> File dibuka dengan Excel / Google Sheets. Simpan kembali sebagai **CSV UTF-8** agar huruf beraksen dan nama Arab tidak rusak.

## Kolom

| Kolom | Wajib | Keterangan |
|---|---|---|
| `sku` | Ya | Kode unik. Barang baru boleh diisi sendiri (mis. `TLW-MEJA-LIPAT`). Kalau SKU sudah ada → diperbarui, bukan digandakan |
| `barcode` | Tidak | Kosongkan bila tidak ada |
| `nama` | Ya | Nama barang 3–120 karakter |
| `kategori` | Ya | `Buku`, `Alat Peraga`, `Seragam`, `Lisensi`, `Jasa`, `Lainnya` |
| `satuan` | Ya | `eks`, `pcs`, `set`, `paket`, `orang` |
| `tipe` | Ya | `barang` (pakai stok), `jasa` (tanpa stok), `non-stok` (tanpa saldo) |
| `harga_het` | Ya* | Harga eceran. Boleh kosong, tapi barang tidak bisa dijual sampai diisi |
| `harga_cabang` | Tidak | Harga modal dari Pusat. **Dipakai menghitung HPP & laba** |
| `harga_rpq` | Tidak | Harga khusus RPQ |
| `harga_lembaga` | Tidak | Harga khusus Lembaga |
| `diskon_min_qty` | Tidak | Minimal qty agar diskon berlaku (mis. `2000` untuk Tilawati 1) |
| `diskon_tipe` | Tidak | `persen` atau `nominal` |
| `diskon_nilai` | Tidak | `4` = 4% (jika tipe persen); `3000` = Rp3.000/unit (jika tipe nominal) |
| `dana_tipe` | Tidak | `persen` atau `nominal` untuk Dana Pembinaan |
| `dana_nilai` | Tidak | `5` = 5%; `1000` = Rp1.000/unit |
| `stok_awal` | Tidak | Saldo awal (hanya untuk tipe `barang`) |
| `berlaku_mulai` | Ya | Tanggal harga mulai berlaku, format `YYYY-MM-DD`. Contoh menaikkan harga per 1 Jan 2027 → `2027-01-01` |
| `catatan` | Tidak | Diabaikan sistem; hanya untuk Anda sendiri |

\* `harga_het` wajib untuk bisa dijual. Barang boleh dibuat dulu lalu dilengkapi harganya.

## Aturan aman

1. **Impor selalu pratinjau dulu.** Sistem menampilkan: berapa barang baru, berapa berubah, berapa galat — sebelum benar-benar disimpan.
2. **Nota lama tidak berubah.** Harga baru hanya berlaku untuk nota sesudah `berlaku_mulai`. Nota yang sudah terbit tetap memakai harga saat itu.
3. **Ada riwayat harga.** Harga lama tidak dihapus; Admin bisa melihat "sebelum → sesudah".
4. **Tidak menimpa suntingan manual.** Kalau Admin sudah mengubah diskon/Dana di aplikasi, kolomnya **kosong** di file tidak akan mereset nilai itu.
5. **Nonaktif, bukan hapus.** Barang yang sudah dipakai nota tidak bisa dihapus; gunakan status Nonaktif.

## Contoh kasus

**A. Naikkan harga Tilawati 1 mulai 1 Jan 2027 dari 9.000 → 9.500**
Salin baris Tilawati 1, ubah `harga_het` menjadi `9500`, `berlaku_mulai` menjadi `2027-01-01`, simpan.

**B. Tambah barang baru "Meja Mengaji Lipat"**

```csv
sku,barcode,nama,kategori,satuan,tipe,harga_het,harga_cabang,harga_rpq,harga_lembaga,diskon_min_qty,diskon_tipe,diskon_nilai,dana_tipe,dana_nilai,stok_awal,berlaku_mulai,catatan
TLW-MEJA-LIPAT,,Meja Mengaji Lipat,Alat Peraga,pcs,barang,250000,200000,230000,235000,,,,,,5,2026-12-10,barang baru
```

**C. Naikkan semua harga HET buku +5%**
Ubah nilai `harga_het` di setiap baris, atau tunggu fitur "ubah massal persen" (rencana P1). Sementara ini, Impor Excel adalah cara massal yang aman.

## Catatan data awal (dari file Juni 2026)

- **Harga seri** (Tilawati 2–6, Peraga 2–6, Kitabati 2–5, Raport/BPS, Terjemah Jld, dsb.) tidak tertulis di masing-masing baris di Excel, hanya di sel merge. Template ini **sudah mengisi** harga seri tersebut dari baris pertama seri; kolom `catatan` menandai baris mana yang ikut seri.
- **`Songkok Tilawati`** tidak punya harga sama sekali di Excel. Wajib diisi Admin sebelum bisa dijual.
- **Tanpa harga Lembaga:** `Panduan 7 Lagu`, `AL QURAN HAFALAN`, dan semua `KEY Android`. Barang ini bisa dijual di tier lain, tetapi diblokir untuk deklarasi Lembaga sampai harga diisi.
- **KEY Android** bertipe `non-stok` (lisensi, tanpa saldo stok).
- **Dana Pembinaan** campuran: sebagian persen (3%/5%), sebagian nominal (Songkok Rp500; Batik Rp1.000).
- **Diskon qty** campuran: sebagian persen (4%/5%), sebagian nominal (Sarung Santri Rp3.000; Sarung Dewasa Rp5.000 untuk qty > 10).
