"""Generator template impor Excel untuk Tilawati POS.

Menghasilkan:
  1. template-impor-produk.csv        -> contoh lengkap (67 SKU, harga seri sudah diisi)
  2. template-impor-produk-kosong.csv -> hanya header, untuk diisi Admin
  3. panduan-impor-produk.md          -> penjelasan kolom & aturan

Sumber harga: '(2026) DAFTAR HARGA CAB, KPA, UNIT per JUNI 2026.xlsx' (sheet CABANG).
Harga seri (merged cell) diisi dari baris pertama rentang merge yang sama.
"""
from __future__ import annotations

import csv

import openpyxl

SRC = "(2026) DAFTAR HARGA CAB, KPA, UNIT per JUNI 2026.xlsx"

HEADERS = [
    "sku", "barcode", "nama", "kategori", "satuan", "tipe",
    "harga_het", "harga_cabang", "harga_rpq", "harga_lembaga",
    "diskon_min_qty", "diskon_tipe", "diskon_nilai",
    "dana_tipe", "dana_nilai", "stok_awal", "berlaku_mulai", "catatan",
]

FIRST_ROW, LAST_ROW = 7, 74


def slug(name: str) -> str:
    base = name.upper()
    for a, b in [("'", ""), (".", ""), (",", ""), ("(", ""), (")", ""), ("&", "DAN"), ("/", "-")]:
        base = base.replace(a, b)
    base = "-".join(base.split())
    base = "".join(ch for ch in base if ch.isalnum() or ch in "-")
    while "--" in base:
        base = base.replace("--", "-")
    return f"TLW-{base.strip('-')[:40]}"


def to_int(v):
    if v is None or v == "":
        return ""
    try:
        return int(round(float(v)))
    except (TypeError, ValueError):
        return ""


def parse_disc(min_qty, val):
    """Kolom TAMBAHAN DISC. Mengembalikan (min_qty, tipe, nilai)."""
    if min_qty is None or val is None:
        return "", "", ""
    if isinstance(min_qty, (int, float)):
        qty = int(min_qty)
    else:
        s = str(min_qty).replace(">", "").replace(".", "").strip()
        qty = int(s) if s.isdigit() else ""

    if isinstance(val, (int, float)):
        f = float(val)
        if f <= 1:  # 0.04 di sel berformat persen -> 4%
            return qty, "persen", round(f * 100, 2)
        return qty, "nominal", int(round(f))  # 3000 -> nominal 3.000/unit
    raw = str(val).strip()
    if raw.endswith("%"):
        return qty, "persen", round(float(raw.rstrip("%").replace(",", ".")), 2)
    try:
        return qty, "nominal", int(round(float(raw.replace(".", "").replace(",", "."))))
    except ValueError:
        return qty, "", ""


def parse_dana(v):
    """Kolom Dana Pembinaan: pecahan (0.03) -> persen, angka besar (1000) -> nominal."""
    if v is None or v == "":
        return "", ""
    try:
        f = float(v)
    except (TypeError, ValueError):
        return "", ""
    if f < 1:
        return "persen", round(f * 100, 2)
    return "nominal", int(round(f))


def classify(name: str) -> str:
    n = name.lower()
    if any(k in n for k in ("batik", "sarung", "songkok")):
        return "Seragam"
    if "key " in n:
        return "Lisensi"
    if any(k in n for k in ("peraga", "kartu", "hard cover")):
        return "Alat Peraga"
    if any(k in n for k in ("pendaftaran", "penataran")):
        return "Jasa"
    return "Buku"


def unit_of(name: str) -> str:
    n = name.lower()
    if "key " in n:
        return "paket"
    if "pendaftaran" in n or "penataran" in n:
        return "orang"
    return "eks"


def type_of(name: str) -> str:
    n = name.lower()
    if "pendaftaran" in n or "penataran" in n:
        return "jasa"
    if "key " in n:
        return "non-stok"
    return "barang"


def main() -> None:
    wb = openpyxl.load_workbook(SRC, data_only=True)
    ws = wb["CABANG"]

    # Peta baris -> baris sumber harga (baris pertama rentang merge vertikal).
    row_src = {}
    for rng in ws.merged_cells.ranges:
        if rng.min_col == rng.max_col and rng.min_row != rng.max_row and rng.min_row >= FIRST_ROW:
            for r in range(rng.min_row, rng.max_row + 1):
                row_src[r] = rng.min_row

    def val(row, col, use_src=True):
        r = row_src.get(row, row) if use_src else row
        return ws.cell(row=r, column=col).value

    names = []
    for r in range(FIRST_ROW, LAST_ROW + 1):
        name = ws.cell(row=r, column=2).value
        if name is None:
            continue
        names.append((r, str(name).strip()))

    # SKU unik: kalau nama menghasilkan slug yang sama, pakai nomor baris Excel.
    used = {}
    rows = []
    for r, name in names:
        src_row = row_src.get(r)
        catatan = ""
        if src_row and src_row != r:
            catatan = f"harga ikut seri: {ws.cell(row=src_row, column=2).value.strip()}"

        het = to_int(val(r, 3))
        if het == "":
            catatan = (catatan + "; " if catatan else "") + "harga belum ada, wajib diisi sebelum dijual"

        d_qty, d_tipe, d_nilai = parse_disc(val(r, 11), val(r, 12))
        dana_tipe, dana_nilai = parse_dana(val(r, 10))

        sku = slug(name)
        if sku in used:
            sku = f"{slug(name)[:36]}-R{r}"
        used[sku] = True

        rows.append([
            sku, "", name, classify(name), unit_of(name), type_of(name),
            het, to_int(val(r, 5)), to_int(val(r, 7)), to_int(val(r, 9)),
            d_qty, d_tipe, d_nilai, dana_tipe, dana_nilai, "",
            "2026-06-01", catatan,
        ])

    with open("template-impor-produk.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(HEADERS)
        w.writerows(rows)

    with open("template-impor-produk-kosong.csv", "w", newline="", encoding="utf-8-sig") as f:
        csv.writer(f).writerow(HEADERS)

    print("baris:", len(rows))
    print("tanpa harga:", sum(1 for r in rows if r[6] == ""))


if __name__ == "__main__":
    main()
