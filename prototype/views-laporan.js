/* ============================================================
   Tilawati Store — views-laporan.js
   Laporan operasional dengan filter, tabel, dan total
   ============================================================ */
"use strict";

const REPORTS = [
  ["penjualan", "Penjualan harian"],
  ["laba", "Laba kotor"],
  ["rekening", "Rekap rekening"],
  ["dana", "Dana Pembinaan"],
  ["fee", "Fee RPQ"],
  ["terlaris", "Barang terlaris"],
  ["stokmin", "Stok minimum"],
  ["kartu", "Kartu stok"],
  ["pelanggan", "Rekap pelanggan"],
  ["pengeluaran", "Pengeluaran"],
  ["pembagian", "Pembagian saham"],
];

function invoicesIn(period) {
  if (period === "2026-Q4") return issuedInvoices().filter((i) => i.date >= "2026-10-01" && i.date <= "2026-12-31");
  return issuedInvoices().filter((i) => i.date.startsWith(period));
}

function reportPeriodLabel(period) {
  return period === "2026-Q4" ? "Okt – Des 2026" : period === "2026-11" ? "November 2026" : "Desember 2026";
}

function viewLaporan() {
  if (!S.reportPeriod) S.reportPeriod = "2026-12";
  const period = S.reportPeriod;
  const inv = invoicesIn(period);
  const menu = REPORTS.map(([k, l]) => {
    const locked = !reportAllowed(k);
    return (
      '<button class="nav-item' + (S.report === k ? " active" : "") + (locked ? " is-locked-row" : "") + '" data-action="report" data-report="' + k + '">' +
        icon(reportIcon(k), 18) + '<span class="nav-label">' + l + "</span>" +
        (locked ? lockedNavBadge() : "") + "</button>"
    );
  }).join("");
  return (
    '<div class="page-head"><div><h1 class="page-title">Laporan</h1>' +
      '<p class="page-sub">Satu kerangka: filter di atas, tabel di tengah, total di bawah · ' + inv.length + " nota</p></div>" +
      '<div class="page-actions">' +
        '<select class="select" id="reportPeriod" style="max-width:180px">' +
          ["2026-12", "2026-11", "2026-Q4"].map((p) => '<option value="' + p + '"' + (period === p ? " selected" : "") + ">" + reportPeriodLabel(p) + "</option>").join("") +
        "</select>" +
        (planAllowsFeature("export")
          ? '<button class="btn btn-secondary" data-action="export-report">' + icon("download", 18) + "Ekspor</button>"
          : '<button class="btn btn-secondary" data-action="upgrade-feature" data-feature="export">' + icon("lock", 18) + "Ekspor</button>") +
      "</div></div>" +
    limitedReportBanner() +
    '<div class="dash-grid">' +
      '<aside class="card" style="align-self:start"><div class="card-body" style="padding:8px">' +
        '<div class="nav-group-label" style="padding-left:12px">Jenis laporan</div>' + menu +
      "</div></aside>" +
      '<div class="stack" id="reportBody">' + reportBodyHTML() + "</div>" +
    "</div>"
  );
}

/* Laporan mana yang terbuka di paket aktif */
function reportFeature(k) {
  if (k === "pembagian") return "equity";
  if (k === "fee") return "fee_rpq";
  return null;
}

function reportAllowed(k) {
  const f = reportFeature(k);
  return !f || planAllowsFeature(f);
}

function reportIcon(k) {
  return {
    penjualan: "receipt", laba: "chart", rekening: "bank", dana: "coins",
    fee: "users", terlaris: "tag", stokmin: "warning", kartu: "package",
    pelanggan: "users", pengeluaran: "wallet", pembagian: "pie",
  }[k] || "chart";
}

function reportBodyHTML() {
  const period = S.reportPeriod;
  const inv = invoicesIn(period);
  if (!reportAllowed(S.report)) {
    const feature = reportFeature(S.report);
    const isModule = needOf(feature).indexOf("module:") === 0;
    return (
      '<div class="card lock-card">' +
        '<div class="lock-ico">' + icon("lock", 24) + "</div>" +
        "<h3>Laporan ini terkunci</h3>" +
        "<p>" + (isModule
          ? "Laporan pembagian saham hanya ada bila modul Pembagian Saham aktif."
          : "Rekap ini bagian dari Paket Lengkap. Angka penjualan harian Anda tetap terbuka.") + "</p>" +
        '<div class="row gap-8" style="justify-content:center;flex-wrap:wrap">' +
          (isModule
            ? '<button class="btn btn-secondary" data-action="toggle-module" data-module="equity_sharing">' + icon("refresh", 18) + "Aktifkan modul (demo)</button>"
            : '<button class="btn btn-primary" data-action="upgrade-feature" data-feature="' + esc(feature) + '">' + icon("arrowRight", 18) + "Lihat Paket Lengkap</button>") +
          '<button class="btn btn-secondary" data-action="report" data-report="penjualan">Buka laporan penjualan</button>' +
        "</div>" +
      "</div>"
    );
  }
  const defs = {
    penjualan: repPenjualan,
    laba: repLaba,
    rekening: repRekening,
    dana: repDana,
    fee: repFee,
    terlaris: repTerlaris,
    stokmin: repStokMin,
    kartu: repKartu,
    pelanggan: repPelanggan,
    pengeluaran: repPengeluaran,
    pembagian: repPembagian,
  };
  const fn = defs[S.report] || repPenjualan;
  return fn(inv, period);
}

function reportCard(title, sub, inner, foot) {
  return (
    '<div class="card">' +
      '<div class="card-head"><div><h3>' + esc(title) + "</h3>" +
        (sub ? '<div class="small muted mt-4">' + sub + "</div>" : "") + "</div>" +
        '<span class="chip" data-action="noop">' + icon("calendar", 14) + reportPeriodLabel(S.reportPeriod) + "</span></div>" +
      '<div class="table-wrap">' + inner + "</div>" +
      (foot || "") +
    "</div>"
  );
}

function invoiceLinkCell(inv) {
  return '<button class="mono strong" data-action="open-invoice" data-id="' + inv.id + '" style="background:none;border:none;padding:0;color:var(--primary-strong);cursor:pointer;font:inherit;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px">' +
    esc(inv.number) + "</button>";
}

function reportInvoiceTable(list) {
  const rows = list.map((inv) => {
    const c = byCustomer(inv.customerId);
    return (
      "<tr>" +
        '<td class="cell-primary">' + invoiceLinkCell(inv) + '<span class="cell-sub">' + fmt.date(inv.date) + "</span></td>" +
        '<td data-label="Pembeli">' + esc(c.name) + '<span class="cell-sub">' + esc(TYPE_LABEL[c.type]) + "</span></td>" +
        '<td data-label="Metode"><span class="badge ' + (inv.method === "transfer" ? "badge-transfer" : "badge-tunai") + '">' +
          (inv.method === "transfer" ? esc(inv.account || "TRANSFER") : "TUNAI") + "</span></td>" +
        '<td data-label="Total" class="num strong">' + fmt.rp(inv.total) + "</td>" +
        '<td class="cell-actions"><button class="btn btn-ghost btn-sm" data-action="open-invoice" data-id="' + inv.id + '" title="Lihat nota">' + icon("eye", 16) + "</button></td>" +
      "</tr>"
    );
  }).join("");
  return (
    '<table class="table stack-table"><thead><tr><th>No. nota</th><th>Pembeli</th><th>Metode</th><th class="num">Total</th><th></th></tr></thead>' +
    "<tbody>" + rows + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   R-01 PENJUALAN HARIAN
------------------------------------------------------------ */
function repPenjualan(inv, period) {
  const map = {};
  inv.forEach((i) => {
    if (!map[i.date]) map[i.date] = { date: i.date, count: 0, subtotal: 0, dana: 0, total: 0, cash: 0, transfer: 0 };
    const g = map[i.date];
    g.count++;
    g.subtotal += i.subtotal;
    g.dana += i.danaTotal;
    g.total += i.total;
    if (i.method === "transfer") g.transfer += i.total; else g.cash += i.total;
  });
  const rows = Object.values(map).sort((a, b) => (a.date < b.date ? 1 : -1));
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + fmt.date(r.date) + '<span class="cell-sub">' + fmt.week(r.date) + "</span></td>" +
      '<td data-label="Nota" class="num">' + r.count + "</td>" +
      '<td data-label="Subtotal" class="num">' + fmt.rp(r.subtotal) + "</td>" +
      '<td data-label="Dana Pembinaan" class="num">' + fmt.rp(r.dana) + "</td>" +
      '<td data-label="Tunai" class="num">' + fmt.rp(r.cash) + "</td>" +
      '<td data-label="Transfer" class="num">' + fmt.rp(r.transfer) + "</td>" +
      '<td data-label="Total" class="num strong">' + fmt.rp(r.total) + "</td>" +
    "</tr>"
  ).join("");
  const foot = '<tfoot><tr><td>Total ' + rows.length + ' hari</td><td class="num" data-label="Nota">' + inv.length + '</td><td class="num" data-label="Subtotal">' +
    fmt.rp(sum(inv, "subtotal")) + '</td><td class="num" data-label="Dana">' + fmt.rp(sum(inv, "danaTotal")) + '</td><td colspan="2"></td><td class="num" data-label="Total">' +
    fmt.rp(sum(inv, "total")) + "</td></tr></tfoot>";
  return reportCard(
    "Penjualan harian",
    "Nota batal dan retur sudah dikeluarkan dari perhitungan.",
    '<table class="table stack-table"><thead><tr><th>Tanggal</th><th class="num">Nota</th><th class="num">Subtotal</th>' +
      '<th class="num">Dana</th><th class="num">Tunai</th><th class="num">Transfer</th><th class="num">Total</th></tr></thead>' +
      "<tbody>" + body + "</tbody>" + foot + "</table>"
  );
}

/* ------------------------------------------------------------
   R-02 LABA KOTOR
------------------------------------------------------------ */
function labaRows(inv) {
  const rows = [];
  inv.forEach((i) => i.items.forEach((it) => {
    rows.push({ inv: i, it });
  }));
  return rows;
}

function repLaba(inv) {
  const rows = labaRows(inv);
  const subtotal = sum(inv, "subtotal");
  const hpp = sum(rows.map((r) => ({ v: r.it.cost || 0 })), "v");
  const laba = subtotal - hpp;
  const fee = sum(inv, "fee");
  const margin = subtotal ? (laba / subtotal) * 100 : 0;
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + invoiceLinkCell(r.inv) + "</td>" +
      '<td data-label="Item">' + esc(r.it.name) + '<span class="cell-sub mono">' + esc(r.it.sku) + "</span></td>" +
      '<td data-label="Qty" class="num">' + fmt.qty(r.it.qty) + " " + esc(r.it.unit) + "</td>" +
      '<td data-label="Neto" class="num">' + fmt.rp(r.it.net) + "</td>" +
      '<td data-label="HPP" class="num muted">' + fmt.rp(r.it.cost) + "</td>" +
      '<td data-label="Laba" class="num strong">' + fmt.rp(r.it.net - r.it.cost) + "</td>" +
    "</tr>"
  ).join("");
  const foot =
    '<tfoot><tr><td colspan="3">Subtotal barang</td><td class="num" data-label="Subtotal">' + fmt.rp(subtotal) + '</td><td></td><td></td></tr>' +
    '<tr><td colspan="3">HPP</td><td class="num" colspan="3">−' + fmt.rp(hpp) + "</td></tr>" +
    '<tr><td colspan="3">Laba kotor</td><td class="num strong" data-label="Laba kotor">' + fmt.rp(laba) + '</td><td colspan="2" class="num" data-label="Margin">margin ' + fmt.pct(margin) + "</td></tr>" +
    '<tr><td colspan="3">Fee RPQ</td><td class="num" colspan="3">−' + fmt.rp(fee) + "</td></tr>" +
    '<tr><td colspan="3">Laba setelah fee</td><td class="num strong" colspan="3">' + fmt.rp(laba - fee) + "</td></tr></tfoot>";
  return reportCard(
    "Laba kotor",
    "Harga modal memakai tier CABANG yang berlaku saat nota terbit. Hanya untuk Admin & Pengurus.",
    '<table class="table stack-table"><thead><tr><th>Nota</th><th>Item</th><th class="num">Qty</th><th class="num">Neto</th><th class="num">HPP</th><th class="num">Laba</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="6" class="muted">Belum ada penjualan pada periode ini.</td></tr>') + "</tbody>" + foot + "</table>"
  );
}

/* ------------------------------------------------------------
   R-03 REKAP REKENING
------------------------------------------------------------ */
function repRekening(inv) {
  const map = {};
  inv.forEach((i) => {
    const key = i.method === "tunai" ? "Tunai" : (i.account || "Transfer");
    if (!map[key]) map[key] = { name: key, count: 0, total: 0, fee: 0 };
    map[key].count++;
    map[key].total += i.total;
    map[key].fee += i.fee;
  });
  const rows = Object.values(map).sort((a, b) => b.total - a.total);
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + icon("bank", 16) + " " + esc(r.name) + "</td>" +
      '<td data-label="Nota" class="num">' + r.count + "</td>" +
      '<td data-label="Fee RPQ" class="num">' + fmt.rp(r.fee) + "</td>" +
      '<td data-label="Total masuk" class="num strong">' + fmt.rp(r.total) + "</td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Rekap rekening",
    "Transfer wajib memilih rekening agar rekap bank benar.",
    '<table class="table stack-table"><thead><tr><th>Rekening / metode</th><th class="num">Nota</th><th class="num">Fee RPQ</th><th class="num">Total masuk</th></tr></thead>' +
      "<tbody>" + body + "</tbody>" +
      '<tfoot><tr><td>Total</td><td class="num" data-label="Nota">' + inv.length + '</td><td class="num" data-label="Fee RPQ">' + fmt.rp(sum(inv, "fee")) + '</td><td class="num" data-label="Total masuk">' + fmt.rp(sum(inv, "total")) + "</td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-04 DANA PEMBINAAN
------------------------------------------------------------ */
function repDana(inv) {
  const map = {};
  inv.forEach((i) => i.items.forEach((it) => {
    if (!it.dana) return;
    if (!map[it.sku]) map[it.sku] = { sku: it.sku, name: it.name, qty: 0, basis: 0, dana: 0 };
    map[it.sku].qty += it.qty;
    map[it.sku].basis += it.net;
    map[it.sku].dana += it.dana;
  }));
  const rows = Object.values(map).sort((a, b) => b.dana - a.dana);
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(r.name) + '<span class="cell-sub mono">' + esc(r.sku) + "</span></td>" +
      '<td data-label="Qty" class="num">' + fmt.qty(r.qty) + "</td>" +
      '<td data-label="Dasar" class="num">' + fmt.rp(r.basis) + "</td>" +
      '<td data-label="Dana" class="num strong">' + fmt.rp(r.dana) + "</td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Dana Pembinaan",
    "Dihitung per baris sesuai aturan produk (umumnya 5% buku, 3% peraga) dan ditagihkan di nota.",
    '<table class="table stack-table"><thead><tr><th>Produk</th><th class="num">Qty</th><th class="num">Dasar</th><th class="num">Dana</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="4" class="muted">Belum ada Dana Pembinaan pada periode ini.</td></tr>') + "</tbody>" +
      '<tfoot><tr><td>Total dana</td><td class="num" data-label="Qty">' + fmt.qty(sum(rows, "qty")) + '</td><td class="num" data-label="Dasar">' + fmt.rp(sum(rows, "basis")) + '</td><td class="num" data-label="Dana">' + fmt.rp(sum(inv, "danaTotal")) + "</td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-05 FEE RPQ
------------------------------------------------------------ */
function repFee(inv, period) {
  const month = period === "2026-Q4" ? "2026-12" : period;
  const rec = feeRecap(month);
  const rows = rec.rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(r.rpq.name) + '<span class="cell-sub">Kec. ' + esc(r.rpq.kecamatan) + " · " + r.rpq.feeRate + "%</span></td>" +
      '<td data-label="Nota" class="num">' + r.count + "</td>" +
      '<td data-label="Basis" class="num">' + fmt.rp(r.basis) + "</td>" +
      '<td data-label="Fee" class="num strong">' + fmt.rp(r.fee) + "</td>" +
      '<td data-label="Status">' + (r.count === 0 ? '<span class="badge badge-neutral">—</span>' :
        r.settled ? '<span class="badge badge-sudah">Sudah</span>' : '<span class="badge badge-belum">Belum</span>') + "</td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Fee RPQ",
    "Fee dihitung dari subtotal nota lembaga per kecamatan. Tarif dapat berbeda per RPQ.",
    '<table class="table stack-table"><thead><tr><th>RPQ</th><th class="num">Nota</th><th class="num">Basis</th><th class="num">Fee</th><th>Status</th></tr></thead>' +
      "<tbody>" + rows + "</tbody>" +
      '<tfoot><tr><td>Total fee ' + reportPeriodLabel(period) + '</td><td class="num" data-label="Nota">' + sum(rec.rows, "count") + '</td><td class="num" data-label="Basis">' + fmt.rp(sum(rec.rows, "basis")) + '</td><td class="num" data-label="Fee">' + fmt.rp(rec.total) + "</td><td></td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-06 BARANG TERLARIS
------------------------------------------------------------ */
function repTerlaris(inv) {
  const map = {};
  inv.forEach((i) => i.items.forEach((it) => {
    if (!map[it.sku]) map[it.sku] = { sku: it.sku, name: it.name, unit: it.unit, qty: 0, net: 0, invoices: new Set() };
    map[it.sku].qty += it.qty;
    map[it.sku].net += it.net;
    map[it.sku].invoices.add(i.id);
  }));
  const rows = Object.values(map).sort((a, b) => b.qty - a.qty);
  const maxQty = rows.length ? rows[0].qty : 1;
  const body = rows.map((r, i) =>
    "<tr>" +
      '<td class="cell-primary"><span class="mono faint">' + (i + 1) + "</span> " + esc(r.name) + '<span class="cell-sub mono">' + esc(r.sku) + "</span></td>" +
      '<td data-label="Qty" class="num">' + fmt.qty(r.qty) + " " + esc(r.unit) + "</td>" +
      '<td data-label="Nota" class="num">' + r.invoices.size + "</td>" +
      '<td data-label="Omzet" class="num strong">' + fmt.rp(r.net) + "</td>" +
      '<td data-label="Porsi"><div style="height:6px;background:var(--sunken);border-radius:999px;min-width:80px"><div style="height:6px;width:' +
        Math.max(4, Math.round((r.qty / maxQty) * 100)) + '%;background:var(--primary);border-radius:999px"></div></div></td>' +
    "</tr>"
  ).join("");
  return reportCard(
    "Barang terlaris",
    "Diurutkan menurut qty terjual. Omzet memakai harga neto setelah diskon.",
    '<table class="table stack-table"><thead><tr><th>Produk</th><th class="num">Qty</th><th class="num">Nota</th><th class="num">Omzet</th><th>Porsi</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="5" class="muted">Belum ada penjualan.</td></tr>') + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   R-07 STOK MINIMUM
------------------------------------------------------------ */
function repStokMin() {
  const list = PRODUCTS.filter((p) => p.type === "barang" && p.stock != null && p.stock <= p.minStock)
    .sort((a, b) => (a.stock - a.minStock) - (b.stock - b.minStock));
  const body = list.map((p) => {
    const deficit = Math.max(0, p.minStock * 2 - p.stock);
    return (
      "<tr>" +
        '<td class="cell-primary">' + esc(p.name) + '<span class="cell-sub mono">' + esc(p.sku) + "</span></td>" +
        '<td data-label="Stok" class="num">' + fmt.qty(p.stock) + "</td>" +
        '<td data-label="Minimum" class="num">' + fmt.qty(p.minStock) + "</td>" +
        '<td data-label="Saran pesan" class="num strong">' + fmt.qty(deficit) + " " + esc(p.unit) + "</td>" +
        '<td data-label="Estimasi biaya" class="num">' + fmt.rp(deficit * (p.prices.cabang || 0)) + "</td>" +
      "</tr>"
    );
  }).join("");
  const est = list.reduce((a, p) => a + Math.max(0, p.minStock * 2 - p.stock) * (p.prices.cabang || 0), 0);
  return reportCard(
    "Stok minimum",
    "Saran pesan = 2× stok minimum − stok saat ini. Estimasi memakai harga CABANG.",
    '<table class="table stack-table"><thead><tr><th>Produk</th><th class="num">Stok</th><th class="num">Minimum</th><th class="num">Saran pesan</th><th class="num">Estimasi biaya</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="5" class="muted">Semua stok aman.</td></tr>') + "</tbody>" +
      '<tfoot><tr><td>Total estimasi</td><td colspan="4" class="num">' + fmt.rp(est) + "</td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-08 KARTU STOK (ringkas)
------------------------------------------------------------ */
function repKartu() {
  const p = bySku(S.stokSku) || stockProducts()[0];
  const moves = p ? stockMoves(p.sku) : [];
  const body = moves.map((m) =>
    "<tr>" +
      '<td class="cell-primary">' + fmt.date(m.date) + "</td>" +
      '<td data-label="Keterangan">' + esc(m.note) + '<span class="cell-sub mono">' + esc(m.code) + "</span></td>" +
      '<td data-label="Masuk" class="num">' + (m.in ? fmt.qty(m.in) : "—") + "</td>" +
      '<td data-label="Keluar" class="num">' + (m.out ? fmt.qty(m.out) : "—") + "</td>" +
      '<td data-label="Sisa" class="num strong">' + fmt.qty(m.bal) + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="card"><div class="card-head"><div><h3>Kartu stok</h3>' +
      '<div class="small muted mt-4">Running balance dari ledger, bukan kolom yang diedit.</div></div>' +
      '<button class="btn btn-secondary btn-sm" data-action="goto-stok">' + icon("package", 16) + "Buka halaman stok</button></div>" +
      '<div class="card-body" style="padding-bottom:0"><select class="select" id="reportStokProduct" style="max-width:340px">' +
        stockProducts().map((x) => '<option value="' + x.sku + '"' + (p && x.sku === p.sku ? " selected" : "") + ">" + esc(x.name) + " · " + fmt.qty(x.stock) + "</option>").join("") +
      "</select></div>" +
      '<div class="table-wrap"><table class="table stack-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Masuk</th><th class="num">Keluar</th><th class="num">Sisa</th></tr></thead>' +
        "<tbody>" + body + "</tbody></table></div></div>"
  );
}

/* ------------------------------------------------------------
   R-09 REKAP PELANGGAN
------------------------------------------------------------ */
function repPelanggan(inv) {
  const map = {};
  inv.forEach((i) => {
    if (!map[i.customerId]) map[i.customerId] = { c: byCustomer(i.customerId), count: 0, total: 0, last: "" };
    map[i.customerId].count++;
    map[i.customerId].total += i.total;
    if (i.date > map[i.customerId].last) map[i.customerId].last = i.date;
  });
  const rows = Object.values(map).sort((a, b) => b.total - a.total);
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(r.c.name) + '<span class="cell-sub">' + esc(TYPE_LABEL[r.c.type]) + (r.c.kecamatan !== "—" ? " · " + esc(r.c.kecamatan) : "") + "</span></td>" +
      '<td data-label="Nota" class="num">' + r.count + "</td>" +
      '<td data-label="Total" class="num strong">' + fmt.rp(r.total) + "</td>" +
      '<td data-label="Terakhir">' + fmt.date(r.last) + "</td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Rekap pelanggan",
    "Diurutkan menurut total belanja pada periode terpilih.",
    '<table class="table stack-table"><thead><tr><th>Pelanggan</th><th class="num">Nota</th><th class="num">Total belanja</th><th>Terakhir</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="4" class="muted">Belum ada penjualan.</td></tr>') + "</tbody>" +
      '<tfoot><tr><td>Total ' + rows.length + ' pelanggan</td><td class="num" data-label="Nota">' + inv.length + '</td><td class="num" data-label="Total belanja">' + fmt.rp(sum(inv, "total")) + "</td><td></td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-10 PENGELUARAN
------------------------------------------------------------ */
function repPengeluaran(inv, period) {
  const exps = EXPENSES.filter((e) => e.status === "posted" && (period === "2026-Q4" ? e.date <= "2026-12-31" : e.date.startsWith(period)));
  const map = {};
  exps.forEach((e) => {
    if (!map[e.category]) map[e.category] = { cat: e.category, count: 0, amount: 0 };
    map[e.category].count++;
    map[e.category].amount += e.amount;
  });
  const rows = Object.values(map).sort((a, b) => b.amount - a.amount);
  const body = rows.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(r.cat) + "</td>" +
      '<td data-label="Transaksi" class="num">' + r.count + "</td>" +
      '<td data-label="Nominal" class="num strong">' + fmt.rp(r.amount) + "</td>" +
      '<td data-label="Porsi" class="num">' + fmt.pct(sum(exps, "amount") ? (r.amount / sum(exps, "amount")) * 100 : 0) + "</td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Pengeluaran",
    "Hanya pengeluaran berstatus posted yang mengurangi laba bersih. VOID tidak dihitung.",
    '<table class="table stack-table"><thead><tr><th>Kategori</th><th class="num">Transaksi</th><th class="num">Nominal</th><th class="num">Porsi</th></tr></thead>' +
      "<tbody>" + (body || '<tr><td colspan="4" class="muted">Belum ada pengeluaran.</td></tr>') + "</tbody>" +
      '<tfoot><tr><td>Total posted</td><td class="num" data-label="Transaksi">' + exps.length + '</td><td class="num" data-label="Nominal">' + fmt.rp(sum(exps, "amount")) + "</td><td></td></tr></tfoot></table>"
  );
}

/* ------------------------------------------------------------
   R-11 PEMBAGIAN SAHAM
------------------------------------------------------------ */
function repPembagian() {
  const d = PERIOD.distributions;
  const body = d.map((s) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(s.name) + "</td>" +
      '<td data-label="Lembar" class="num">' + s.shares + "</td>" +
      '<td data-label="Porsi" class="num">' + fmt.pct((s.shares / TOTAL_SHARES) * 100) + "</td>" +
      '<td data-label="Hak" class="num strong">' + fmt.rp(s.amount) + "</td>" +
      '<td data-label="Status"><span class="badge ' + (s.status === "dibayar" ? "badge-dibayar" : "badge-dihitung") + '">' + s.status.toUpperCase() + "</span></td>" +
    "</tr>"
  ).join("");
  return reportCard(
    "Pembagian saham · " + PERIOD.code,
    "Laba bersih Q4 " + fmt.rp(PERIOD.net) + " dibagi 100% menurut lembar saham.",
    '<table class="table stack-table"><thead><tr><th>Pemilik</th><th class="num">Lembar</th><th class="num">Porsi</th><th class="num">Hak</th><th>Status</th></tr></thead>' +
      "<tbody>" + body + "</tbody>" +
      '<tfoot><tr><td>Total</td><td class="num" data-label="Lembar">' + TOTAL_SHARES + '</td><td class="num" data-label="Porsi">100,0%</td><td class="num" data-label="Hak">' + fmt.rp(sum(d, "amount")) + "</td><td></td></tr></tfoot></table>" +
      '<div class="small muted" style="padding:12px 16px;border-top:1px solid var(--line)">' + icon("info", 14) +
        " Peran Pemilik Saham melihat versi baca-saja di menu Keuntungan Saya.</div>"
  );
}
