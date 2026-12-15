/* ============================================================
   Tilawati Store — views-stok.js
   Kartu stok, penerimaan barang, opname
   ============================================================ */
"use strict";

const EXTRA_RECEIPTS = [];

function stockMoves(sku) {
  const p = bySku(sku);
  if (!p || p.type !== "barang" || p.stock == null) return [];
  if (sku === "TLW-001") return STOCK_MOVEMENTS;
  let bal = 0;
  const rows = [];
  const opening = Math.max(10, Math.round(p.stock * 0.6) + 20);
  rows.push({ date: "2026-06-01", note: "Stok awal", code: "ADJ-OPENING", in: opening, out: 0 });
  bal = opening;
  rows.push({ date: "2026-07-04", note: "Terima dari Pusat", code: "TRM/202607/0008", in: 30, out: 0 });
  bal += 30;
  issuedInvoices()
    .filter((inv) => inv.items.some((it) => it.sku === sku))
    .slice(0, 2)
    .forEach((inv) => {
      const q = inv.items.find((it) => it.sku === sku).qty;
      if (q <= bal) {
        bal -= q;
        rows.push({ date: inv.date, note: "Jual", code: inv.number, in: 0, out: q });
      }
    });
  if (bal !== p.stock) {
    const diff = p.stock - bal;
    rows.push({
      date: TODAY,
      note: diff > 0 ? "Penyesuaian stok (opname)" : "Opname (rusak / selisih)",
      code: "OPN/202612/0001",
      in: diff > 0 ? diff : 0,
      out: diff < 0 ? -diff : 0,
    });
  }
  let b = 0;
  return rows.map((r) => {
    b += r.in - r.out;
    return { ...r, bal: b };
  });
}

function stockProducts() {
  return PRODUCTS.filter((p) => p.type === "barang" && p.stock != null);
}

function viewStok() {
  const canEdit = S.user.role === "admin";
  const tabs = [
    ["kartu", "Kartu stok"],
    ["penerimaan", "Penerimaan barang"],
    ["opname", "Stok opname"],
  ];
  return (
    '<div class="page-head"><div><h1 class="page-title">Stok</h1>' +
      '<p class="page-sub">Saldo, mutasi, penerimaan Pusat, dan opname · ' + (canEdit ? "Admin" : "baca-saja") + "</p></div>" +
      '<div class="page-actions">' +
        metricPill("Nilai persediaan", fmt.rp(stockValue())) +
        (canEdit ? '<button class="btn btn-primary" data-action="go-receipt">' + icon("plus", 18) + "Catat penerimaan</button>" : "") +
      "</div></div>" +
    '<div class="tabs">' + tabs.map(([k, l]) =>
      '<button class="tab' + (S.stokTab === k ? " active" : "") + '" data-action="stok-tab" data-tab="' + k + '">' + l + "</button>"
    ).join("") + "</div>" +
    (S.stokTab === "penerimaan" ? viewPenerimaan(canEdit) : S.stokTab === "opname" ? viewOpname(canEdit) : viewKartuStok(canEdit))
  );
}

function metricPill(label, value) {
  return '<span class="chip" data-action="noop" title="' + esc(label) + '">' + icon("package", 16) + esc(label) + ": " + value + "</span>";
}

function stockValue() {
  return sum(stockProducts().map((p) => ({ v: (p.prices.cabang || 0) * p.stock })), "v");
}

function viewKartuStok(canEdit) {
  const p = bySku(S.stokSku) || stockProducts()[0];
  if (!p) return '<div class="empty"><h4>Belum ada produk berstok</h4></div>';
  S.stokSku = p.sku;
  const moves = stockMoves(p.sku);
  const low = p.stock <= p.minStock;
  const status = p.stock <= 0 ? ["Habis", "badge-habis"] : low ? ["Menipis", "badge-menipis"] : ["Aman", "badge-lunas"];
  const rows = moves.map((m) =>
    "<tr>" +
      '<td class="cell-primary">' + fmt.date(m.date) + "</td>" +
      '<td data-label="Keterangan">' + esc(m.note) + '<span class="cell-sub mono">' + esc(m.code) + "</span></td>" +
      '<td data-label="Masuk" class="num">' + (m.in ? fmt.qty(m.in) : "—") + "</td>" +
      '<td data-label="Keluar" class="num">' + (m.out ? fmt.qty(m.out) : "—") + "</td>" +
      '<td data-label="Sisa" class="num strong">' + fmt.qty(m.bal) + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="card mb-16"><div class="card-body">' +
      '<div class="row-between wrap gap-16">' +
        '<div><div class="card-title">' + icon("books", 16) + " " + esc(p.name) + '</div>' +
          '<div class="small muted mt-4 mono">' + esc(p.sku) + " · " + esc(p.unit) + " · " + esc(p.category) + "</div></div>" +
        '<div class="stat-strip">' +
          '<div class="ss-item"><div class="ss-l">Saldo</div><div class="ss-v">' + fmt.qty(p.stock) + " " + esc(p.unit) + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Minimum</div><div class="ss-v">' + fmt.qty(p.minStock) + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Status</div><div class="ss-v"><span class="badge ' + status[1] + '">' + status[0] + "</span></div></div>" +
        "</div>" +
      "</div>" +
      '<div class="filters mt-16" style="margin-bottom:0">' +
        '<select class="select grow" id="stokProduct" style="max-width:340px">' +
          stockProducts().map((x) => '<option value="' + x.sku + '"' + (x.sku === p.sku ? " selected" : "") + ">" + esc(x.name) + " · " + fmt.qty(x.stock) + " " + esc(x.unit) + "</option>").join("") +
        "</select>" +
        '<span class="small muted">Filter: 01/06/2026 – 07/12/2026</span>' +
        '<span class="spacer"></span>' +
        '<button class="btn btn-secondary btn-sm" data-action="print-stock">' + icon("print", 16) + "Cetak</button>" +
        '<button class="btn btn-secondary btn-sm" data-action="export-stock">' + icon("download", 16) + "Ekspor</button>" +
      "</div>" +
    "</div></div>" +
    '<div class="card"><div class="table-wrap"><table class="table stack-table"><thead><tr>' +
      "<th>Tanggal</th><th>Keterangan</th><th class=\"num\">Masuk</th><th class=\"num\">Keluar</th><th class=\"num\">Sisa</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>" +
      '<div class="small muted" style="padding:12px 16px;border-top:1px solid var(--line)">' +
        "Menampilkan " + moves.length + " mutasi · sisa dihitung dari ledger, bukan kolom yang diedit." +
      "</div>" +
    "</div></div>" +
    '<div class="warn-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
      " Kartu stok harus sama dengan kartu fisik. Setiap mutasi memuat nomor dokumen agar dapat ditelusuri ke nota, penerimaan, retur, atau opname." +
    "</div>"
  );
}

function viewPenerimaan(canEdit) {
  const receipts = [PENERIMAAN].concat(EXTRA_RECEIPTS);
  return receipts.map((rc, idx) => {
    const rows = rc.rows.map((r) =>
      "<tr>" +
        '<td class="cell-primary">' + esc(r.name) + '<span class="cell-sub mono">' + esc(r.sku) + "</span></td>" +
        '<td data-label="Qty" class="num">' + fmt.qty(r.qty) + "</td>" +
        '<td data-label="Harga beli" class="num">' + fmt.num(r.price) + "</td>" +
        '<td data-label="Subtotal" class="num strong">' + fmt.num(r.qty * r.price) + "</td>" +
      "</tr>"
    ).join("");
    const total = rc.rows.reduce((a, r) => a + r.qty * r.price, 0);
    return (
      '<div class="card' + (idx ? " mt-16" : "") + '">' +
        '<div class="card-head"><div><h3>' + esc(rc.number) + "</h3>" +
          '<div class="small muted mt-4">' + fmt.date(rc.date) + " · " + esc(rc.origin) + "</div></div>" +
          '<div class="row gap-8"><span class="badge badge-posted">' + icon("check", 12) + " DIPOSTING</span>" +
          '<button class="btn btn-ghost btn-sm" data-action="print-receipt">' + icon("print", 16) + "Bukti</button></div></div>" +
        '<div class="table-wrap"><table class="table stack-table"><thead><tr>' +
          "<th>Barang</th><th class=\"num\">Qty</th><th class=\"num\">Harga beli</th><th class=\"num\">Subtotal</th>" +
          "</tr></thead><tbody>" + rows + "</tbody></table>" +
          '<div class="row-between" style="padding:12px 16px;border-top:1px solid var(--line)">' +
            '<span class="small muted">' + rc.rows.length + " baris · " + fmt.qty(sum(rc.rows, "qty")) + " unit" +
              (rc.note ? " · " + esc(rc.note) : "") + "</span>" +
            '<span class="strong num">' + fmt.rp(total) + "</span>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }).join("") +
    '<div class="card mt-16"><div class="card-body"><div class="row-between wrap gap-16">' +
      '<div><div class="card-title">Penerimaan adalah satu-satunya jalur penambahan stok dari Pusat</div>' +
        '<div class="small muted mt-4">Harga beli default diambil dari harga CABANG yang berlaku. Posting membuat satu mutasi per baris.</div></div>' +
      (canEdit ? '<button class="btn btn-primary" data-action="new-receipt">' + icon("plus", 18) + "Penerimaan baru</button>" : "") +
    "</div></div></div>";
}

function openReceiptForm() {
  if (S.user.role !== "admin") return;
  const opts = (sel) => stockProducts().slice(0, 12).map((p) =>
    '<option value="' + p.sku + '"' + (p.sku === sel ? " selected" : "") + ">" + esc(p.name) + "</option>"
  ).join("");
  const line = (i, sku, qty) =>
    '<div class="form-row mb-8">' +
      '<div class="field" style="margin:0"><select class="select" data-recv-sku="' + i + '">' + opts(sku) + "</select></div>" +
      '<div class="field" style="margin:0"><input class="input" data-recv-qty="' + i + '" inputmode="numeric" value="' + qty + '" placeholder="Qty" /></div>' +
    "</div>";
  openDialog(
    dialogShell(
      "Penerimaan barang baru",
      "Posting menambah stok dan mencatat mutasi IN_PURCHASE.",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Nomor</label><input class="input" id="recvNumber" value="TRM/202612/0004" /></div>' +
        '<div class="field"><label class="field-label">Tanggal</label><input class="input" id="recvDate" value="' + TODAY + '" /></div>' +
      "</div>" +
      '<div class="field"><label class="field-label">Asal</label><input class="input" id="recvOrigin" value="Pusat — Nurul Falah Surabaya" /></div>' +
      '<div class="field"><label class="field-label">Catatan</label><input class="input" id="recvNote" placeholder="Contoh: kiriman mingguan" /></div>' +
      '<span class="field-label">Barang</span>' +
      line(0, "TLW-002", 60) + line(1, "PRG-002", 12) + line(2, "PAUD-01", 20) +
      '<span class="field-hint">Harga beli otomatis memakai harga CABANG produk.</span>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="post-receipt">' + icon("check", 18) + "Posting penerimaan</button>",
      { cls: "wide" }
    )
  );
}

function postReceipt() {
  const rows = [];
  for (let i = 0; i < 3; i++) {
    const sku = (($('[data-recv-sku="' + i + '"]') || {}).value || "").trim();
    const qtyRaw = (($('[data-recv-qty="' + i + '"]') || {}).value || "").replace(/[^\d]/g, "");
    const qty = qtyRaw ? Number(qtyRaw) : 0;
    if (!sku || qty <= 0) continue;
    const p = bySku(sku);
    if (!p) continue;
    rows.push({ sku: p.sku, name: p.name, qty, price: p.prices.cabang || 0 });
    p.stock = (p.stock || 0) + qty;
  }
  if (!rows.length) {
    toast("Belum ada barang", "Isi minimal satu baris dengan qty lebih dari nol.", "warn");
    return;
  }
  EXTRA_RECEIPTS.unshift({
    number: (($("#recvNumber") || {}).value || "").trim() || "TRM/202612/0004",
    date: (($("#recvDate") || {}).value || "").trim() || TODAY,
    origin: (($("#recvOrigin") || {}).value || "").trim() || "Pusat",
    note: (($("#recvNote") || {}).value || "").trim(),
    rows,
  });
  logAudit("Bagus", "stock.purchase_posted", "memposting penerimaan " + EXTRA_RECEIPTS[0].number);
  closeDialog();
  S.stokTab = "penerimaan";
  render();
  toast("Penerimaan diposting", rows.length + " baris · stok sudah bertambah.", "success");
}

function viewOpname(canEdit) {
  const rows = OPNAME.rows.map((r) => {
    const p = bySku(r.sku);
    const diff = r.physical == null ? null : r.physical - r.system;
    const cell = canEdit
      ? '<input class="input" style="max-width:110px" data-opname-sku="' + r.sku + '" inputmode="numeric" value="' + (r.physical == null ? "" : r.physical) + '" placeholder="—" />'
      : (r.physical == null ? '<span class="faint">belum dihitung</span>' : fmt.qty(r.physical));
    const reason = canEdit
      ? '<input class="input" data-opname-reason="' + r.sku + '" value="' + esc(r.reason) + '" placeholder="Wajib jika selisih" />'
      : esc(r.reason || "—");
    return (
      "<tr>" +
        '<td class="cell-primary">' + esc(r.name) + '<span class="cell-sub mono">' + esc(r.sku) + "</span></td>" +
        '<td data-label="Sistem" class="num">' + fmt.qty(r.system) + "</td>" +
        '<td data-label="Fisik">' + cell + "</td>" +
        '<td data-label="Selisih" class="num ' + (diff ? "strong" : "") + '"' + (diff ? ' style="color:' + (diff < 0 ? "var(--danger)" : "var(--warning)") + '"' : "") + ">" +
          (diff == null ? "—" : (diff > 0 ? "+" : "") + fmt.qty(diff)) + "</td>" +
        '<td data-label="Alasan">' + reason + "</td>" +
      "</tr>"
    );
  }).join("");
  const counted = OPNAME.rows.filter((r) => r.physical != null).length;
  const diffUnit = OPNAME.rows.reduce((a, r) => a + (r.physical == null ? 0 : r.physical - r.system), 0);
  const diffValue = OPNAME.rows.reduce((a, r) => {
    if (r.physical == null) return a;
    const p = bySku(r.sku);
    return a + (r.physical - r.system) * (p.prices.cabang || 0);
  }, 0);
  return (
    '<div class="card mb-16"><div class="card-body">' +
      '<div class="row-between wrap gap-16">' +
        '<div><div class="card-title">' + esc(OPNAME.number) + ' · <span class="badge badge-draf">DRAF</span></div>' +
          '<div class="small muted mt-4">Tanggal ' + fmt.date(OPNAME.date) + " · Petugas Bagus</div></div>" +
        '<div class="stat-strip">' +
          '<div class="ss-item"><div class="ss-l">Baris diisi</div><div class="ss-v">' + counted + " / " + OPNAME.rows.length + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Selisih unit</div><div class="ss-v">' + (diffUnit > 0 ? "+" : "") + fmt.qty(diffUnit) + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Selisih nilai</div><div class="ss-v" style="' + (diffValue < 0 ? "color:var(--danger)" : "") + '">' + fmt.rp(diffValue) + "</div></div>" +
        "</div>" +
      "</div>" +
      '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
        " Isi qty fisik. Selisih dihitung otomatis; alasan wajib jika selisih ≠ 0. Fisik kosong berarti belum dihitung." +
      "</div>" +
    "</div></div>" +
    '<div class="card"><div class="table-wrap"><table class="table stack-table"><thead><tr>' +
      "<th>Barang</th><th class=\"num\">Sistem</th><th>Fisik</th><th class=\"num\">Selisih</th><th>Alasan</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      (canEdit
        ? '<div class="card-pad" style="border-top:1px solid var(--line);display:flex;justify-content:flex-end;gap:8px">' +
            '<button class="btn btn-secondary" data-action="toast-demo" data-title="Draf opname disimpan">Simpan draf</button>' +
            '<button class="btn btn-primary" data-action="post-opname">' + icon("check", 18) + "Posting opname</button>" +
          "</div>"
        : "") +
    "</div>"
  );
}

function postOpname() {
  if (S.user.role !== "admin") return;
  const updates = [];
  let missingReason = false;
  OPNAME.rows.forEach((r) => {
    const input = $('[data-opname-sku="' + r.sku + '"]');
    const reasonEl = $('[data-opname-reason="' + r.sku + '"]');
    if (!input) return;
    const raw = String(input.value).replace(/[^\d]/g, "");
    const physical = raw === "" ? null : Number(raw);
    const reason = (reasonEl ? reasonEl.value : "").trim();
    if (physical == null) return;
    const diff = physical - r.system;
    if (diff !== 0 && !reason) missingReason = true;
    r.physical = physical;
    r.reason = reason;
    if (diff !== 0) updates.push({ sku: r.sku, physical, diff });
  });
  if (missingReason) {
    toast("Alasan belum diisi", "Setiap baris dengan selisih wajib memiliki alasan.", "warn");
    return;
  }
  if (!updates.length) {
    toast("Belum ada selisih", "Tidak ada mutasi yang perlu diposting.", "info");
    return;
  }
  updates.forEach((u) => {
    const p = bySku(u.sku);
    if (p) p.stock = u.physical;
  });
  OPNAME.date = TODAY;
  logAudit("Bagus", "stock.opname_posted", "memposting opname " + OPNAME.number + " · " + updates.length + " penyesuaian");
  render();
  toast("Opname diposting", updates.length + " baris disesuaikan · stok diperbarui.", "success");
}
