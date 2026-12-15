/* ============================================================
   Tilawati Store — data.js
   Data fiktif + mesin harga, untuk demo.
   ============================================================ */
"use strict";

const TODAY = "2026-12-10";
const NOW_DT = "2026-12-10T14:25:00";

/* ------------------------------------------------------------
   PERAN & NAVIGASI
------------------------------------------------------------ */
const ROLE_LABEL = {
  kasir: "Kasir",
  admin: "Admin Toko",
  pengurus: "Pengawas",
  pemilik: "Pemilik Saham",
  vendor: "Vendor",
  superadmin: "Superadmin",
};

const ROLE_META = {
  kasir: { name: "Siti Aminah", email: "kasir@alhikmah.id", initials: "SA", desc: "Pegawai pelayan toko" },
  admin: { name: "Bagus AR", email: "admin@alhikmah.id", initials: "BA", desc: "Kelola harga, stok, laporan" },
  pengurus: { name: "H. Nurokhim", email: "pengawas@alhikmah.id", initials: "HN", desc: "Pantau bisnis dari ponsel" },
  pemilik: { name: "Bagus AR", email: "pemilik@alhikmah.id", initials: "BA", desc: "Pemegang 10 lembar saham" },
  vendor: { name: "Vendor Teknis", email: "vendor@alhikmah.id", initials: "VT", desc: "Pemeliharaan & audit" },
  superadmin: { name: "Kepala SaaS", email: "pakhusnulid@gmail.com", initials: "KH", desc: "Mengelola seluruh platform Tilawati Store; bypass paket & tenant" },
};

const USERS = {
  kasir: { name: "Siti Aminah", role: "kasir", email: "kasir@alhikmah.id", password: "kasir2026", initials: "SA" },
  admin: { name: "Bagus AR", role: "admin", email: "admin@alhikmah.id", password: "admin2026", initials: "BA" },
  pengurus: { name: "H. Nurokhim", role: "pengurus", email: "pengawas@alhikmah.id", password: "pengawas2026", initials: "HN" },
  pemilik: { name: "Bagus AR", role: "pemilik", email: "pemilik@alhikmah.id", password: "pemilik2026", initials: "BA", shares: 10 },
  vendor: { name: "Vendor Teknis", role: "vendor", email: "vendor@alhikmah.id", password: "vendor2026", initials: "VT" },
  superadmin: { name: "Kepala SaaS", role: "superadmin", email: "pakhusnulid@gmail.com", password: "superadmin2026", initials: "KH" },
};

const DEMO_ACCOUNTS = ["kasir", "admin", "pengurus", "pemilik", "superadmin", "vendor"];
// Peran yang ditampilkan di layar masuk & dialog ganti peran.
// Vendor (akses teknis/pemeliharaan) disembunyikan dari demo.
// Pemilik Saham hanya relevan bila modul khusus pembagian saham menyala.
function visibleRoles() {
  return DEMO_ACCOUNTS.filter(function (r) {
    if (r === "vendor") return false;
    if (r === "pemilik") return moduleOn("equity_sharing");
    if (r === "superadmin") return true; // superadmin tampil selalu di login
    return true;
  });
}

const ROLE_NAV = {
  kasir: ["dashboard", "kasir", "produk", "stok", "pelanggan"],
  admin: ["dashboard", "kasir", "produk", "stok", "pelanggan", "keuangan", "laporan", "pengaturan"],
  pengurus: ["dashboard", "laporan", "stok", "pelanggan", "produk", "keuangan", "pengaturan", "audit"],
  pemilik: ["keuntungan-saya", "tabel-pemilik", "akun"],
  superadmin: ["platform", "tenant", "tagihan", "paket", "audit-platform", "akun"],
  vendor: ["dashboard", "produk", "pengaturan", "audit"],
};

const ROUTE_ROLES = {
  dashboard: ["kasir", "admin", "pengurus", "vendor"],
  kasir: ["kasir", "admin"],
  produk: ["kasir", "admin", "pengurus", "vendor"],
  stok: ["kasir", "admin", "pengurus"],
  pelanggan: ["kasir", "admin", "pengurus"],
  keuangan: ["admin", "pengurus"],
  pengeluaran: ["admin", "pengurus"],
  bukukas: ["admin", "pengurus", "pemilik"],
  keuntungan: ["admin", "pengurus"],
  laporan: ["admin", "pengurus"],
  pengaturan: ["admin", "pengurus", "vendor"],
  audit: ["admin", "pengurus", "vendor"],
  "keuntungan-saya": ["pemilik"],
  "tabel-pemilik": ["pemilik", "pengurus", "admin"],
  akun: ["kasir", "admin", "pengurus", "pemilik", "superadmin", "vendor"],
  platform: ["superadmin"],
  tenant: ["superadmin"],
  tagihan: ["superadmin"],
  paket: ["superadmin"],
  "audit-platform": ["superadmin"],
};

const HOME = {
  kasir: "kasir",
  admin: "dashboard",
  pengurus: "dashboard",
  pemilik: "keuntungan-saya",
  superadmin: "platform",
  vendor: "dashboard",
};

const BOTTOM = {
  kasir: ["dashboard", "kasir", "produk", "pelanggan"],
  admin: ["dashboard", "kasir", "stok", "laporan", "pengaturan"],
  pengurus: ["dashboard", "laporan", "stok", "keuangan"],
  pemilik: ["keuntungan-saya", "tabel-pemilik", "akun"],
  superadmin: ["platform", "tenant", "tagihan", "akun"],
  vendor: ["dashboard", "produk", "audit", "akun"],
};

const NAV_META = {
  dashboard: { label: "Dashboard", icon: "grid" },
  kasir: { label: "Kasir", icon: "register" },
  produk: { label: "Produk & harga", icon: "books" },
  stok: { label: "Stok", icon: "package" },
  pelanggan: { label: "Pelanggan & RPQ", icon: "users" },
  keuangan: { label: "Keuangan", icon: "wallet" },
  pengeluaran: { label: "Pengeluaran", icon: "receipt" },
  bukukas: { label: "Buku kas", icon: "wallet" },
  keuntungan: { label: "Keuntungan", icon: "pie" },
  laporan: { label: "Laporan", icon: "chart" },
  pengaturan: { label: "Pengaturan", icon: "gear" },
  audit: { label: "Jejak audit", icon: "shield" },
  "keuntungan-saya": { label: "Keuntungan Saya", icon: "pie" },
  "tabel-pemilik": { label: "Tabel Pemilik", icon: "users" },
  akun: { label: "Akun", icon: "user" },
  platform: { label: "Ringkasan platform", icon: "grid" },
  tenant: { label: "Tenant", icon: "home" },
  tagihan: { label: "Tagihan & langganan", icon: "receipt" },
  paket: { label: "Paket & harga", icon: "tag" },
  "audit-platform": { label: "Jejak platform", icon: "shield" },
};

/* ------------------------------------------------------------
   WILAYAH & RPQ
------------------------------------------------------------ */
const RPQS = [
  { name: "RPQ Semanding", kecamatan: "Semanding", contact: "Ust. Abdul Wahid", phone: "0812-4444-0001", feeRate: 5, active: true },
  { name: "RPQ Merakurak", kecamatan: "Merakurak", contact: "Ust. Sholeh", phone: "0812-4444-0002", feeRate: 5, active: true },
  { name: "RPQ Palang", kecamatan: "Palang", contact: "Ust. Mukhlis", phone: "0812-4444-0003", feeRate: 5, active: true },
  { name: "RPQ Jenu", kecamatan: "Jenu", contact: "Ust. Rodli", phone: "0812-4444-0004", feeRate: 5, active: true },
  { name: "RPQ Tambakboyo", kecamatan: "Tambakboyo", contact: "Ust. Fauzi", phone: "0812-4444-0005", feeRate: 4, active: true },
];

function getRpq(kecamatan) {
  return RPQS.find((r) => r.active && r.kecamatan === kecamatan) || null;
}

/* ------------------------------------------------------------
   PRODUK (4 tier harga)
------------------------------------------------------------ */
function prod(sku, name, category, unit, type, stock, minStock, het, cabang, rpq, lembaga, opts) {
  const o = opts || {};
  return {
    sku, name, category, unit, type,
    stock: stock == null ? null : stock,
    minStock: minStock == null ? 5 : minStock,
    barcode: o.barcode || "",
    active: o.active !== false,
    prices: { het, cabang, rpq, lembaga },
    discount: o.discount || null,
    dana: o.dana || null,
    desc: o.desc || "",
  };
}

const D5 = { type: "persen", value: 5, basis: "lembaga", active: true };
const D3 = { type: "persen", value: 3, basis: "lembaga", active: true };
const DISC4 = { minQty: 120, type: "persen", value: 4, active: true };
const DISC5 = { minQty: 200, type: "persen", value: 5, active: true };
const DISCOUNT_RULES = [
  { id: "disc-1", name: "Diskon Grosir Buku (>200 eks)", minQty: 200, type: "persen", value: 5, active: true },
  { id: "disc-2", name: "Diskon Grosir Peraga (>120 set)", minQty: 120, type: "persen", value: 4, active: true },
];

const PRODUCTS = [
  prod("TLW-001", "Tilawati 1", "Buku", "eks", "barang", 120, 20, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-002", "Tilawati 2", "Buku", "eks", "barang", 96, 20, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-003", "Tilawati 3", "Buku", "eks", "barang", 80, 20, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-004", "Tilawati 4", "Buku", "eks", "barang", 64, 15, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-005", "Tilawati 5", "Buku", "eks", "barang", 10, 15, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-006", "Tilawati 6", "Buku", "eks", "barang", 40, 10, 8100, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("TLW-007", "Panduan 7 Lagu", "Buku", "eks", "barang", 25, 10, 15000, 10000, 13000, null, { dana: D3, desc: "Harga Lembaga belum diisi" }),
  prod("TLW-008", "Al-Qur'an Hafalan", "Buku", "eks", "barang", 30, 10, 45000, 32000, 40000, 45000, { dana: D3 }),
  prod("PRG-001", "Tilawati Peraga 1", "Alat Peraga", "set", "barang", 84, 10, 42000, 33600, 36750, 39900, { discount: DISC4, dana: D3 }),
  prod("PRG-002", "Tilawati Peraga 2", "Alat Peraga", "set", "barang", 60, 10, 42000, 33600, 36750, 39900, { discount: DISC4, dana: D3 }),
  prod("PRG-003", "Tilawati Peraga 3", "Alat Peraga", "set", "barang", 45, 10, 42000, 33600, 36750, 39900, { discount: DISC4, dana: D3 }),
  prod("PRG-004", "Meja Mengaji Lipat", "Alat Peraga", "unit", "barang", 1, 2, 275000, 210000, 250000, 265000, { desc: "Produk baru di luar daftar harga awal" }),
  prod("PAUD-01", "Tilawati PAUD", "Buku", "eks", "barang", 40, 10, 9000, 6300, 7200, 8550, { dana: D3 }),
  prod("KTB-001", "Kitabati 1", "Buku", "eks", "barang", 110, 15, 9000, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("KTB-002", "Kitabati 2", "Buku", "eks", "barang", 90, 15, 9000, 5580, 6750, 8100, { discount: DISC5, dana: D5 }),
  prod("SRG-01", "Batik Santri (Hijau)", "Seragam", "pcs", "barang", 12, 5, 43000, 36000, 40000, 43000),
  prod("SRG-02", "Sarung Tilawati (Santri)", "Seragam", "pcs", "barang", 8, 5, 70000, 60000, 67000, 70000),
  prod("SRG-03", "Songkok Tilawati", "Seragam", "pcs", "barang", 2, 3, null, 45000, null, null, { desc: "Hanya punya harga modal" }),
  prod("SRG-04", "Seragam Tilawati Lengkap", "Seragam", "pcs", "barang", 2, 3, 185000, 150000, 175000, 185000),
  prod("LIS-01", "KEY Android (Lisensi)", "Lisensi", "unit", "non-stok", null, 0, 150000, 120000, 140000, 150000),
  prod("LIS-02", "Paket Lisensi Digital TPQ", "Lisensi", "paket", "non-stok", null, 0, 600000, 450000, 550000, 580000, { dana: D3 }),
  prod("JSA-01", "Pendaftaran Penataran", "Jasa", "orang", "jasa", null, 0, 350000, null, 300000, 325000, { desc: "Administrasi penataran / sertifikasi" }),
];

const bySku = (sku) => PRODUCTS.find((p) => p.sku === sku);

/* ------------------------------------------------------------
   PELANGGAN
------------------------------------------------------------ */
const CUSTOMERS = [
  { id: "c-umum", type: "umum", name: "Umum", institution: "—", phone: "", address: "—", kecamatan: "—" },
  { id: "c-hikmah", type: "lembaga", name: "TPQ Al-Hikmah", institution: "TPQ Al-Hikmah", phone: "0812-1111-2222", address: "Jl. Raya Semanding No. 12", kecamatan: "Semanding" },
  { id: "c-nurul", type: "lembaga", name: "TPQ Nurul Iman", institution: "TPQ Nurul Iman", phone: "0812-2222-3333", address: "Jl. Merakurak No. 4", kecamatan: "Merakurak" },
  { id: "c-sdmuh", type: "lembaga", name: "SD Muhammadiyah 1", institution: "SD Muhammadiyah 1", phone: "0812-3333-4444", address: "Jl. Palang No. 8", kecamatan: "Palang" },
  { id: "c-falah", type: "lembaga", name: "TPQ Al-Falah", institution: "TPQ Al-Falah", phone: "0812-4444-5555", address: "Jl. Jenu No. 21", kecamatan: "Jenu" },
  { id: "c-annur", type: "lembaga", name: "TPQ An-Nur", institution: "TPQ An-Nur", phone: "0812-5555-6666", address: "Jl. Tambakboyo No. 3", kecamatan: "Tambakboyo" },
  { id: "c-madin", type: "lembaga", name: "MTs Negeri Sidoarjo", institution: "MTs Negeri Sidoarjo", phone: "0812-9999-0000", address: "Jl. Raya Sidoarjo No. 1", kecamatan: "Sidoarjo" },
  { id: "c-rpq-sem", type: "rpq", name: "RPQ Semanding", institution: "RPQ Semanding", phone: "0812-6666-0001", address: "Kec. Semanding", kecamatan: "Semanding" },
  { id: "c-rpq-mer", type: "rpq", name: "RPQ Merakurak", institution: "RPQ Merakurak", phone: "0812-7777-0002", address: "Kec. Merakurak", kecamatan: "Merakurak" },
  { id: "c-rpq-pal", type: "rpq", name: "RPQ Palang", institution: "RPQ Palang", phone: "0812-8888-0003", address: "Kec. Palang", kecamatan: "Palang" },
];

const byCustomer = (id) => CUSTOMERS.find((c) => c.id === id) || CUSTOMERS[0];

const TYPE_LABEL = { umum: "Eceran", lembaga: "Lembaga", rpq: "RPQ" };

function tierOf(customer) {
  if (!customer) return "het";
  if (customer.type === "lembaga") return "lembaga";
  if (customer.type === "rpq") return "rpq";
  return "het";
}

/* ------------------------------------------------------------
   MESIN HARGA
------------------------------------------------------------ */
function calcLine(product, qty, tier) {
  const price = product.prices[tier];
  if (price == null) {
    return { error: true, price: null, gross: 0, disc: 0, discLabel: "", net: 0, dana: 0, cost: 0 };
  }
  const gross = price * qty;
  let disc = 0;
  let discLabel = "";
  const d = product.discount;
  if (d && d.active && qty > d.minQty) {
    if (d.type === "persen") {
      disc = Math.round((gross * d.value) / 100);
      discLabel = d.value + "%";
    } else {
      disc = d.value * qty;
      discLabel = fmt.rp(d.value) + "/unit";
    }
  }
  const net = gross - disc;
  let dana = 0;
  const dn = product.dana;
  if (dn && dn.active && (dn.basis === "all" || dn.basis === tier)) {
    dana = dn.type === "persen" ? Math.round((net * dn.value) / 100) : dn.value * qty;
  }
  const cost = (product.prices.cabang || 0) * qty;
  return { error: false, price, gross, disc, discLabel, net, dana, cost };
}

let __invSeq = 0;

function buildInvoice(o) {
  const cust = byCustomer(o.customerId);
  const tier = tierOf(cust);
  const lines = o.items.map((it) => {
    const p = bySku(it.sku);
    const c = calcLine(p, it.qty, tier);
    return {
      sku: p.sku, name: p.name, unit: p.unit, qty: it.qty,
      price: c.price, gross: c.gross, disc: c.disc, discLabel: c.discLabel,
      net: c.net, dana: c.dana, cost: c.cost, error: c.error,
    };
  });
  const subtotal = sum(lines, "net");
  const danaTotal = sum(lines, "dana");
  const total = subtotal + danaTotal;
  const rpq = getRpq(cust.kecamatan);
  const fee = cust.type === "lembaga" && rpq ? Math.round((subtotal * rpq.feeRate) / 100) : 0;
  const cost = sum(lines, "cost");
  const isCash = o.method === "tunai";
  const cash = o.cash != null ? o.cash : isCash ? Math.ceil(total / 50000) * 50000 : total;
  return {
    id: "inv" + ++__invSeq,
    number: o.number, date: o.date, customerId: cust.id, tier,
    method: o.method, account: o.account || (isCash ? "Tunai" : ""),
    items: lines, subtotal, danaTotal, total, fee,
    feeSettled: !!o.feeSettled,
    cost, grossProfit: subtotal - cost,
    cashier: o.cashier || "Bagus", status: o.status || "issued",
    voidReason: o.voidReason || null, note: o.note || null,
    cash, change: Math.max(0, cash - total),
  };
}

function nextInvoiceNumber() {
  const prefix = "ALH/202612/";
  const seqs = INVOICES.filter((i) => i.number.startsWith(prefix)).map((i) => parseInt(i.number.slice(-4), 10));
  const next = (seqs.length ? Math.max.apply(null, seqs) : 31) + 1;
  return prefix + String(next).padStart(4, "0");
}

/* ------------------------------------------------------------
   NOTA CONTOH
------------------------------------------------------------ */
const INVOICES = [];
INVOICES.push(buildInvoice({ number: "ALH/202612/0033", date: "2026-12-10", customerId: "c-annur", method: "transfer", account: "BSI", items: [{ sku: "TLW-001", qty: 40 }, { sku: "TLW-002", qty: 30 }], cashier: "Bagus" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0032", date: "2026-12-10", customerId: "c-rpq-sem", method: "tunai", items: [{ sku: "TLW-003", qty: 100 }, { sku: "PAUD-01", qty: 20 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0031", date: "2026-12-07", customerId: "c-hikmah", method: "transfer", account: "BRI", items: [{ sku: "TLW-001", qty: 200 }, { sku: "PRG-001", qty: 150 }], cashier: "Bagus" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0030", date: "2026-12-06", customerId: "c-rpq-mer", method: "tunai", items: [{ sku: "TLW-003", qty: 120 }, { sku: "PRG-002", qty: 40 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0029", date: "2026-12-05", customerId: "c-umum", method: "tunai", items: [{ sku: "TLW-001", qty: 15 }, { sku: "PAUD-01", qty: 5 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0028", date: "2026-12-04", customerId: "c-sdmuh", method: "transfer", account: "BSI", items: [{ sku: "TLW-002", qty: 100 }, { sku: "PAUD-01", qty: 40 }], cashier: "Bagus", feeSettled: true }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0027", date: "2026-12-03", customerId: "c-nurul", method: "tunai", items: [{ sku: "KTB-001", qty: 80 }, { sku: "TLW-001", qty: 20 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0026", date: "2026-12-02", customerId: "c-falah", method: "transfer", account: "Mandiri", items: [{ sku: "PRG-003", qty: 30 }, { sku: "TLW-003", qty: 50 }], cashier: "Bagus" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0025", date: "2026-12-01", customerId: "c-annur", method: "tunai", items: [{ sku: "TLW-002", qty: 30 }, { sku: "KTB-002", qty: 20 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202612/0024", date: "2026-12-02", customerId: "c-madin", method: "transfer", account: "BRI", items: [{ sku: "PRG-001", qty: 80 }, { sku: "PRG-002", qty: 60 }, { sku: "TLW-004", qty: 100 }], cashier: "Bagus" }));
INVOICES.push(buildInvoice({ number: "ALH/202611/0023", date: "2026-11-29", customerId: "c-hikmah", method: "transfer", account: "BRI", items: [{ sku: "TLW-001", qty: 150 }, { sku: "PRG-001", qty: 100 }], cashier: "Bagus" }));
INVOICES.push(buildInvoice({ number: "ALH/202611/0022", date: "2026-11-27", customerId: "c-rpq-sem", method: "tunai", items: [{ sku: "TLW-003", qty: 80 }], cashier: "Siti" }));
INVOICES.push(buildInvoice({ number: "ALH/202611/0021", date: "2026-11-24", customerId: "c-sdmuh", method: "transfer", account: "BSI", items: [{ sku: "PAUD-01", qty: 60 }], cashier: "Bagus", feeSettled: true }));
INVOICES.push(buildInvoice({ number: "ALH/202611/0020", date: "2026-11-20", customerId: "c-umum", method: "tunai", items: [{ sku: "SRG-01", qty: 2 }, { sku: "SRG-02", qty: 1 }], cashier: "Siti" }));

// Satu nota batal untuk mendemokan status.
const VOID_INV = buildInvoice({ number: "ALH/202612/0018", date: "2026-12-02", customerId: "c-umum", method: "tunai", items: [{ sku: "TLW-002", qty: 5 }], cashier: "Siti", status: "void", voidReason: "Salah pilih pelanggan" });
INVOICES.push(VOID_INV);

const issuedInvoices = () => INVOICES.filter((i) => i.status === "issued");
const deferredInvoices = (month) => issuedInvoices().filter((i) => i.date.startsWith(month));

/* ------------------------------------------------------------
   BANK, SAHAM
------------------------------------------------------------ */
const BANK_ACCOUNTS = [
  { bank: "BRI", number: "0123-01-000000-30-1", name: "Toko Kitab Al-Hikmah", active: true },
  { bank: "BSI", number: "7000000000", name: "Toko Kitab Al-Hikmah", active: true },
  { bank: "Mandiri", number: "1400000000000", name: "Toko Kitab Al-Hikmah", active: true },
];

const SHAREHOLDERS = [
  { id: "s1", name: "Nurokhim", shares: 10 },
  { id: "s2", name: "Bagus AR", shares: 10 },
  { id: "s3", name: "Saiful", shares: 3 },
  { id: "s4", name: "Mubin", shares: 3 },
  { id: "s5", name: "Fathoni", shares: 3 },
  { id: "s6", name: "Mustaghfiroh", shares: 3 },
];
const TOTAL_SHARES = 32;

/* ------------------------------------------------------------
   PENGELUARAN
------------------------------------------------------------ */
const EXPENSES = [
  { id: "e1", date: "2026-12-07", category: "Gaji", desc: "Gaji kasir Desember", amount: 3500000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e2", date: "2026-12-07", category: "Gaji", desc: "Gaji admin Desember", amount: 2800000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e3", date: "2026-12-06", category: "Operasional", desc: "Listrik & air Desember", amount: 420000, method: "BSI", status: "posted", by: "Bagus" },
  { id: "e4", date: "2026-12-06", category: "Sewa", desc: "Sewa ruko Desember", amount: 1500000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e5", date: "2026-12-05", category: "Pembelian Pusat", desc: "Kiriman kitab Tilawati", amount: 2100000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e6", date: "2026-12-04", category: "Transport", desc: "Ongkir kirim Sidoarjo", amount: 185000, method: "Tunai", status: "posted", by: "Bagus" },
  { id: "e7", date: "2026-12-03", category: "Dana Pembinaan", desc: "Setoran Dana Pembinaan November", amount: 1120000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e8", date: "2026-11-28", category: "Gaji", desc: "Gaji kasir November", amount: 3500000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e9", date: "2026-11-27", category: "Operasional", desc: "Listrik & air November", amount: 375000, method: "BSI", status: "posted", by: "Bagus" },
  { id: "e10", date: "2026-11-25", category: "Transport", desc: "Transport pengiriman", amount: 300000, method: "Tunai", status: "posted", by: "Bagus" },
  { id: "e11", date: "2026-11-22", category: "Operasional", desc: "Pembelian ATK & perlengkapan", amount: 200000, method: "Tunai", status: "posted", by: "Bagus" },
  { id: "e12", date: "2026-11-20", category: "Dana Pembinaan", desc: "Setoran Dana Pembinaan Oktober", amount: 2000000, method: "BRI", status: "posted", by: "Bagus" },
  { id: "e13", date: "2026-12-03", category: "Fee RPQ", desc: "Fee Semanding November", amount: 623000, method: "BSI", status: "void", voidReason: "Salah kecamatan", by: "Bagus" },
];

const EXPENSE_CATS = ["Gaji", "Operasional", "Transport", "Pembelian Pusat", "Dana Pembinaan", "Fee RPQ", "Sewa", "Lain-lain"];

/* ------------------------------------------------------------
   PERIODE TRIWULAN & PEMBAGIAN
------------------------------------------------------------ */
function computeDistributions(net) {
  if (net <= 0) {
    return SHAREHOLDERS.map((s) => ({ ...s, amount: 0, adj: 0, status: "rugi" }));
  }
  const amounts = SHAREHOLDERS.map((s) => ({
    ...s,
    amount: Math.round((net * s.shares) / TOTAL_SHARES),
    adj: 0,
    status: "dihitung",
  }));
  const diff = net - sum(amounts, "amount");
  if (diff !== 0) {
    // penyeimbang ke pemilik porsi terbesar
    amounts[0].amount += diff;
    amounts[0].adj = diff;
  }
  return amounts;
}

const PERIOD_EXPENSES = sum(EXPENSES.filter((e) => e.status === "posted"), "amount");
const PERIOD = {
  code: "2026-Q4",
  label: "Okt – Des 2026",
  start: "2026-10-01",
  end: "2026-12-31",
  revenue: 90000000,
  cogs: 62000000,
  gross: 28000000,
  expenses: PERIOD_EXPENSES,
  net: 28000000 - PERIOD_EXPENSES,
  status: "dihitung",
};
PERIOD.distributions = computeDistributions(PERIOD.net).map((d, i) => {
  if (i === 0 || i === 1) return { ...d, status: "dibayar", paidAt: "2026-12-09", method: "Transfer BRI" };
  return d;
});

/* ------------------------------------------------------------
   AUDIT, STOK, PENERIMAAN, OPNAME
------------------------------------------------------------ */
const AUDIT = [
  { id: "a0", at: "2026-12-10T14:32:00", user: "Bagus", action: "invoice.issued", detail: "menerbitkan nota ALH/202612/0033" },
  { id: "a0b", at: "2026-12-10T14:28:00", user: "Siti", action: "invoice.issued", detail: "menerbitkan nota ALH/202612/0032" },
  { id: "a1", at: "2026-12-10T14:22:00", user: "Bagus", action: "invoice.issued", detail: "menerbitkan nota ALH/202612/0031" },
  { id: "a2", at: "2026-12-10T14:10:00", user: "Bagus", action: "price.updated", detail: "mengubah harga LEMBAGA Tilawati 1: 8.100 → 8.300" },
  { id: "a3", at: "2026-12-10T13:58:00", user: "Siti", action: "login.failed", detail: "gagal login (2/5)" },
  { id: "a4", at: "2026-12-09T16:30:00", user: "Bagus", action: "distribution.paid", detail: "menandai pembagian Q4 Nurokhim dibayar" },
  { id: "a5", at: "2026-12-09T11:05:00", user: "Bagus", action: "expense.posted", detail: "memposting pengeluaran Gaji kasir Desember" },
  { id: "a6", at: "2026-12-08T09:15:00", user: "Bagus", action: "stock.purchase_posted", detail: "memposting penerimaan TRM/202612/0003" },
  { id: "a7", at: "2026-12-07T14:25:00", user: "Bagus", action: "invoice.issued", detail: "menerbitkan nota ALH/202612/0031" },
  { id: "a8", at: "2026-12-06T10:40:00", user: "Bagus", action: "invoice.voided", detail: "membatalkan nota ALH/202612/0018 — Salah pilih pelanggan" },
  { id: "a9", at: "2026-12-05T08:30:00", user: "Siti", action: "login.success", detail: "masuk dari perangkat konter" },
  { id: "a10", at: "2026-12-04T15:10:00", user: "Bagus", action: "fee.settled", detail: "menandai fee RPQ Palang sudah diserahkan" },
  { id: "a11", at: "2026-12-03T09:45:00", user: "Bagus", action: "expense.created", detail: "mencatat pengeluaran Fee Semanding November" },
  { id: "a12", at: "2026-12-02T13:20:00", user: "Bagus", action: "user.role_changed", detail: "menambahkan akun pemilik saham Bagus AR (terpisah)" },
];

const STOCK_MOVEMENTS = [
  { date: "2026-06-01", note: "Stok awal", code: "ADJ-OPENING", in: 120, out: 0, bal: 120 },
  { date: "2026-06-12", note: "Terima dari Pusat", code: "TRM/202606/0012", in: 96, out: 0, bal: 216 },
  { date: "2026-06-18", note: "Jual", code: "ALH/202606/0018", in: 0, out: 84, bal: 132 },
  { date: "2026-06-22", note: "Retur jual", code: "RTR/202606/0002", in: 2, out: 0, bal: 134 },
  { date: "2026-06-28", note: "Opname (rusak 2)", code: "OPN/202606/0001", in: 0, out: 3, bal: 131 },
  { date: "2026-11-29", note: "Jual", code: "ALH/202611/0023", in: 0, out: 11, bal: 120 },
];

const PENERIMAAN = {
  number: "TRM/202612/0003",
  date: "2026-12-07",
  origin: "Pusat — Nurul Falah Surabaya",
  note: "Kiriman mingguan",
  rows: [
    { sku: "TLW-001", name: "Tilawati 1", qty: 100, price: 5580 },
    { sku: "PRG-001", name: "Tilawati Peraga 1", qty: 24, price: 33600 },
    { sku: "SRG-01", name: "Batik Santri (Hijau)", qty: 10, price: 36000 },
  ],
};

const OPNAME = {
  number: "OPN/202612/0001",
  date: TODAY,
  rows: [
    { sku: "TLW-001", name: "Tilawati 1", system: 120, physical: 117, reason: "Rusak saat kirim" },
    { sku: "TLW-002", name: "Tilawati 2", system: 96, physical: 96, reason: "" },
    { sku: "PRG-001", name: "Tilawati Peraga 1", system: 84, physical: 85, reason: "Salah hitung" },
    { sku: "PAUD-01", name: "Tilawati PAUD", system: 40, physical: null, reason: "" },
  ],
};

/* Grafik demo 14 hari */
const CHART = [
  { day: "27/11", value: 2400000 },
  { day: "28/11", value: 2100000 },
  { day: "29/11", value: 1800000 },
  { day: "30/11", value: 2600000 },
  { day: "01/12", value: 3200000 },
  { day: "02/12", value: 2900000 },
  { day: "03/12", value: 1400000 },
  { day: "04/12", value: 0 },
  { day: "05/12", value: 0 },
  { day: "06/12", value: 2200000 },
  { day: "07/12", value: 1900000 },
  { day: "08/12", value: 2700000 },
  { day: "09/12", value: 3000000 },
  { day: "10/12", value: 0 },
];

/* ============================================================
   DATA PLATFORM (khusus Superadmin — lintas tenant)
   ============================================================ */
const ADDON_EQUITY_PRICE = 99000;

const TENANT_STATUS = {
  active: { label: "Aktif", badge: "badge-lunas", desc: "Langganan berjalan normal" },
  trial: { label: "Trial", badge: "badge-tunai", desc: "Masa uji coba gratis" },
  grace: { label: "Masa tenggang", badge: "badge-warning", desc: "Lewat jatuh tempo, fitur masih terbuka" },
  read_only: { label: "Baca-saja", badge: "badge-neutral", desc: "Data bisa dilihat, transaksi baru terkunci" },
  suspended: { label: "Ditangguhkan", badge: "badge-danger", desc: "Akses dihentikan sementara" },
};

const TENANTS = [
  { slug: "al-hikmah", name: "Toko Kitab Al-Hikmah", city: "Sidoarjo", owner: "Bagus AR", phone: "0812-1111-2222",
    plan: "basic", status: "active", joined: "2026-08-14", periodEnd: "2027-01-14", users: 2, products: 22,
    modules: { equity_sharing: false }, lastActive: "2026-12-10", note: "Tenant demo utama." },
  { slug: "nurul-iman", name: "Toko Kitab Nurul Iman", city: "Gresik", owner: "H. Sholeh", phone: "0813-2222-3333",
    plan: "lengkap", status: "active", joined: "2026-09-02", periodEnd: "2027-01-01", users: 5, products: 48,
    modules: { equity_sharing: false }, lastActive: "2026-12-15", note: "" },
  { slug: "madin-sby", name: "Koperasi Madrasah Al-Falah", city: "Surabaya", owner: "Ust. Ridwan", phone: "0815-4444-5555",
    plan: "lengkap", status: "active", joined: "2026-07-11", periodEnd: "2027-02-01", users: 6, products: 76,
    modules: { equity_sharing: true }, lastActive: "2026-12-15", note: "Satu-satunya tenant dengan modul pembagian saham." },
  { slug: "baitul-quran", name: "Baitul Qur'an Mart", city: "Malang", owner: "Ust. Hasan", phone: "0817-6666-7777",
    plan: "basic", status: "active", joined: "2026-10-20", periodEnd: "2027-01-19", users: 2, products: 31,
    modules: { equity_sharing: false }, lastActive: "2026-12-14", note: "" },
  { slug: "al-falah", name: "Toko Kitab Al-Falah", city: "Pasuruan", owner: "Ust. Zainal", phone: "0819-8888-9999",
    plan: "basic", status: "trial", joined: "2026-12-08", periodEnd: "2026-12-22", users: 1, products: 12,
    modules: { equity_sharing: false }, lastActive: "2026-12-13", note: "Trial 14 hari dari pendaftaran mandiri." },
  { slug: "an-nur", name: "An-Nur Bookstore", city: "Mojokerto", owner: "Ust. Fauzi", phone: "0812-1212-3434",
    plan: "basic", status: "grace", joined: "2026-06-05", periodEnd: "2026-12-10", users: 2, products: 27,
    modules: { equity_sharing: false }, lastActive: "2026-12-09", note: "Tagihan Desember belum dibayar (5 hari)." },
  { slug: "nurul-huda", name: "Toko Nurul Huda", city: "Kediri", owner: "Ust. Mukhlis", phone: "0813-5656-7878",
    plan: "lengkap", status: "read_only", joined: "2026-05-22", periodEnd: "2026-11-30", users: 4, products: 40,
    modules: { equity_sharing: false }, lastActive: "2026-11-29", note: "Menunggak 15 hari; transaksi baru terkunci." },
];

const SAAS_INVOICES = [
  { no: "INV/2026/0041", slug: "al-hikmah", plan: "basic", amount: 49000, periodStart: "2026-12-15", periodEnd: "2027-01-14", status: "paid", paidAt: "2026-12-15", method: "Transfer BSI" },
  { no: "INV/2026/0040", slug: "madin-sby", plan: "lengkap", amount: 198000, periodStart: "2026-12-01", periodEnd: "2027-01-01", status: "paid", paidAt: "2026-12-01", method: "Transfer BRI" },
  { no: "INV/2026/0039", slug: "nurul-iman", plan: "lengkap", amount: 99000, periodStart: "2026-12-01", periodEnd: "2027-01-01", status: "paid", paidAt: "2026-12-02", method: "QRIS" },
  { no: "INV/2026/0038", slug: "baitul-quran", plan: "basic", amount: 49000, periodStart: "2026-12-19", periodEnd: "2027-01-19", status: "paid", paidAt: "2026-12-14", method: "Transfer Mandiri" },
  { no: "INV/2026/0037", slug: "an-nur", plan: "basic", amount: 49000, periodStart: "2026-11-10", periodEnd: "2026-12-10", status: "failed", paidAt: null, method: "Virtual account" },
  { no: "INV/2026/0036", slug: "nurul-huda", plan: "lengkap", amount: 99000, periodStart: "2026-11-01", periodEnd: "2026-11-30", status: "pending", paidAt: null, method: "Transfer BRI" },
  { no: "INV/2026/0035", slug: "al-hikmah", plan: "basic", amount: 49000, periodStart: "2026-11-15", periodEnd: "2026-12-14", status: "paid", paidAt: "2026-11-15", method: "Transfer BSI" },
  { no: "INV/2026/0034", slug: "madin-sby", plan: "lengkap", amount: 198000, periodStart: "2026-11-01", periodEnd: "2026-12-01", status: "paid", paidAt: "2026-11-01", method: "Transfer BRI" },
];

const PLATFORM_EVENTS = [
  { at: "2026-12-15T08:40:00", kind: "payment", title: "INV/2026/0041 lunas", sub: "Toko Kitab Al-Hikmah · Rp49.000 · Transfer BSI" },
  { at: "2026-12-14T16:12:00", kind: "payment", title: "INV/2026/0038 lunas", sub: "Baitul Qur'an Mart · Rp49.000 · Transfer Mandiri" },
  { at: "2026-12-12T10:05:00", kind: "plan", title: "Paket dinaikkan ke Lengkap", sub: "Koperasi Madrasah Al-Falah · add-on saham aktif" },
  { at: "2026-12-11T09:30:00", kind: "status", title: "Status berubah: masa tenggang", sub: "An-Nur Bookstore · tagihan Desember belum dibayar" },
  { at: "2026-12-08T14:20:00", kind: "signup", title: "Tenant baru mendaftar", sub: "Toko Kitab Al-Falah · Pasuruan · trial 14 hari" },
  { at: "2026-12-05T11:45:00", kind: "status", title: "Status berubah: baca-saja", sub: "Toko Nurul Huda · menunggak 15 hari" },
  { at: "2026-12-02T08:15:00", kind: "payment", title: "INV/2026/0039 lunas", sub: "Toko Kitab Nurul Iman · Rp99.000 · QRIS" },
  { at: "2026-11-28T13:00:00", kind: "module", title: "Modul pembagian saham diaktifkan", sub: "Koperasi Madrasah Al-Falah · add-on Rp99.000/bln" },
];

/* ------------------------------------------------------------
   HELPER PLATFORM
------------------------------------------------------------ */
function findTenant(slug) {
  return TENANTS.find((t) => t.slug === slug) || null;
}

function planOfTenant(t) {
  return (typeof PLANS !== "undefined" && PLANS[t.plan]) || null;
}

function addonMrrOf(t) {
  return t.modules && t.modules.equity_sharing ? ADDON_EQUITY_PRICE : 0;
}

function tenantMrr(t) {
  if (t.status !== "active") return 0;
  const p = planOfTenant(t);
  return (p ? p.price : 0) + addonMrrOf(t);
}

function tenantStatusBadge(status) {
  const s = TENANT_STATUS[status] || TENANT_STATUS.active;
  return '<span class="badge ' + s.badge + '">' + esc(s.label) + "</span>";
}

function platformStats() {
  const active = TENANTS.filter((t) => t.status === "active");
  const trial = TENANTS.filter((t) => t.status === "trial");
  const risk = TENANTS.filter((t) => ["grace", "read_only", "suspended"].includes(t.status));
  const mrr = TENANTS.reduce((n, t) => n + tenantMrr(t), 0);
  return {
    total: TENANTS.length,
    active: active.length,
    trial: trial.length,
    risk: risk.length,
    mrr: mrr,
    arr: mrr * 12,
    arpu: active.length ? Math.round(mrr / active.length) : 0,
    equityTenants: TENANTS.filter((t) => t.modules && t.modules.equity_sharing).length,
    newThisMonth: TENANTS.filter((t) => t.joined.startsWith("2026-12")).length,
  };
}

function saasInvoiceBadge(status) {
  if (status === "paid") return '<span class="badge badge-lunas">Lunas</span>';
  if (status === "pending") return '<span class="badge badge-warning">Menunggu</span>';
  return '<span class="badge badge-danger">Gagal</span>';
}
