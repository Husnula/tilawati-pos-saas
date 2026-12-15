/* ============================================================
   Tilawati Store — views-kasir.js
   Layar kasir, keranjang, pelanggan, pembayaran, nota
   ============================================================ */
"use strict";

function currentCustomer() {
  return byCustomer(S.customerId);
}
function currentTier() {
  return tierOf(currentCustomer());
}
function cartLineData() {
  const tier = currentTier();
  return S.cart.map((it) => {
    const p = bySku(it.sku);
    const c = calcLine(p, it.qty, tier);
    return { ...it, product: p, calc: c };
  });
}
function cartTotals() {
  const lines = cartLineData();
  const subtotal = sum(lines.map((l) => l.calc), "net");
  const danaTotal = sum(lines.map((l) => l.calc), "dana");
  const cust = currentCustomer();
  const rpq = getRpq(cust.kecamatan);
  const fee = cust.type === "lembaga" && rpq ? Math.round((subtotal * rpq.feeRate) / 100) : 0;
  return { lines, subtotal, danaTotal, total: subtotal + danaTotal, fee, cust, tier: currentTier(), rpq };
}
function cartQtyOf(sku) {
  const it = S.cart.find((x) => x.sku === sku);
  return it ? it.qty : 0;
}

/* ------------------------------------------------------------
   LAYAR KASIR
------------------------------------------------------------ */
function viewKasir() {
  if (S.catalogCat == null) S.catalogCat = "Semua";
  const cats = ["Semua"].concat(Array.from(new Set(PRODUCTS.map((p) => p.category))));
  return (
    '<div class="page-head"><div><h1 class="page-title">Kasir</h1><p class="page-sub">' + esc(TENANT.name) + ' · pilih pelanggan untuk tier harga otomatis</p></div>' +
      '<div class="page-actions"><span class="chip" data-action="noop">' + icon("register", 16) + "F2 cari · F8 bayar</span></div></div>" +
    '<div class="pos">' +
      '<section class="pos-panel pos-catalog">' +
        '<div class="pos-head">' +
          '<div class="search">' + icon("search", 16) + '<input class="input" id="scanInput" placeholder="Cari nama, SKU, atau scan barcode…" autocomplete="off" value="' + esc(S.catalogQuery) + '" /></div>' +
          '<div class="row-between">' +
            '<span class="small muted">Kategori</span>' +
            '<select class="select" id="catFilter" style="max-width:190px">' +
              cats.map((c) => '<option' + (S.catalogCat === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") +
            "</select>" +
          "</div>" +
        "</div>" +
        '<div class="pos-scroll"><div class="cat-list" id="catalogList">' + catalogHTML() + "</div></div>" +
      "</section>" +
      '<section class="pos-panel cart">' +
        '<div class="cart-head"><div class="strong">Keranjang · <span id="cartCount">' + cartUnitCount() + ' item</span></div>' +
          '<button class="btn btn-ghost btn-sm" data-action="clear-cart"' + (S.cart.length ? "" : " disabled") + '>' + icon("trash", 16) + "Kosongkan</button></div>" +
        '<div style="padding:12px 16px;border-bottom:1px solid var(--line)">' + customerPickHTML() + "</div>" +
        '<div class="pos-scroll"><div class="cart-lines" id="cartLines">' + cartLinesHTML() + "</div></div>" +
        '<div class="cart-foot"><button class="btn btn-secondary btn-sm" data-action="hold-cart">' + icon("clipboard", 16) + "Tahan transaksi</button>" +
          '<button class="btn btn-ghost btn-sm" data-action="new-order">Nota baru</button></div>' +
      "</section>" +
      '<aside class="pos-panel summary" id="summaryPanel">' + summaryHTML() + "</aside>" +
    "</div>" +
    '<div class="pos-mobile-bar" id="mobileBar">' + mobileBarHTML() + "</div>"
  );
}

function cartUnitCount() {
  return S.cart.reduce((a, x) => a + x.qty, 0);
}

function catalogHTML() {
  const q = (S.catalogQuery || "").toLowerCase().trim();
  const tier = currentTier();
  const cat = S.catalogCat || "Semua";
  const list = PRODUCTS.filter((p) => p.active)
    .filter((p) => cat === "Semua" || p.category === cat)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.barcode || "").includes(q));
  if (!list.length) {
    return '<div class="empty" style="padding:32px 16px"><div class="empty-ico">' + icon("search", 22) + "</div><h4>Barang tidak ditemukan</h4><p>Coba kata kunci lain atau tambah produk baru.</p></div>";
  }
  return list.map((p) => {
    const price = p.prices[tier];
    const sold = cartQtyOf(p.sku);
    const stok = p.stock == null ? null : p.stock - sold;
    const isBarang = p.type === "barang";
    const noPrice = price == null;
    const noStock = isBarang && stok <= 0;
    const disabled = noPrice || noStock || !p.active;
    const stockWarn = isBarang && stok != null && stok <= p.minStock;
    const meta = isBarang
      ? '<span class="' + (stockWarn ? "strong" : "") + '" style="' + (stockWarn ? "color:var(--warning)" : "") + '">stok ' + fmt.qty(stok) + " " + esc(p.unit) + "</span>"
      : '<span>' + esc(p.type === "jasa" ? "Jasa" : "Non-stok") + "</span>";
    return (
      '<button class="cat-item" data-action="add-cart" data-sku="' + p.sku + '"' + (disabled ? " disabled" : "") + ">" +
        '<span class="cat-thumb">' + icon(catIcon(p.category), 20) + "</span>" +
        '<span class="cat-info"><span class="cat-name">' + esc(p.name) + '</span><span class="cat-meta"><span class="mono">' + esc(p.sku) + "</span>" + meta + "</span></span>" +
        '<span class="cat-price">' +
          (noPrice ? '<span class="p" style="color:var(--danger);font-size:11px">Belum diisi</span>' : '<span class="p">' + fmt.rp(price) + "</span>") +
          '<span class="s">' + (sold ? sold + " di keranjang" : noPrice ? tier.toUpperCase() : "") + "</span>" +
        "</span>" +
      "</button>"
    );
  }).join("");
}

function catIcon(cat) {
  return { Buku: "books", "Alat Peraga": "box", Seragam: "tag", Lisensi: "lock", Jasa: "clipboard" }[cat] || "package";
}

function customerPickHTML() {
  const c = currentCustomer();
  return (
    '<button class="customer-pick" data-action="open-customer">' +
      '<span class="cp-ico">' + icon(c.type === "rpq" ? "users" : c.type === "lembaga" ? "home" : "user", 16) + "</span>" +
      '<span style="min-width:0"><span class="cp-name">' + esc(c.name) + '</span><span class="cp-sub">' + esc(c.type === "umum" ? "Pembeli umum · HET" : c.kecamatan + (c.type === "lembaga" ? " · tier Lembaga" : " · tier RPQ")) + "</span></span>" +
      '<span class="cp-tier"><span class="tier tier-' + (c.type === "lembaga" ? "lembaga" : c.type === "rpq" ? "rpq" : "het") + '">' + (c.type === "lembaga" ? "LEMBAGA" : c.type === "rpq" ? "RPQ" : "HET") + "</span></span>" +
    "</button>"
  );
}

function cartLinesHTML() {
  const { lines } = cartTotals();
  if (!lines.length) {
    return '<div class="cart-empty"><div class="empty-ico" style="margin:0 auto 10px">' + icon("register", 24) + "</div><div class=\"strong\" style=\"color:var(--ink)\">Keranjang kosong</div><div class=\"small mt-4\">Scan barcode atau pilih barang dari katalog.</div></div>";
  }
  return lines.map((l) => {
    const p = l.product;
    const c = l.calc;
    return (
      '<div class="cart-line">' +
        '<div class="cart-line-top"><div style="min-width:0"><div class="cart-line-name">' + esc(p.name) + '</div><div class="cart-line-sku">' + esc(p.sku) + "</div></div>" +
          '<div class="cart-line-sub">' + (c.error ? "—" : fmt.num(c.net)) + "</div></div>" +
        '<div class="cart-line-bottom">' +
          '<div class="row gap-8">' +
            '<div class="qty-stepper"><button data-action="dec-qty" data-sku="' + p.sku + '" aria-label="Kurangi">' + icon("minus", 14) + "</button>" +
              '<input class="qty-input" data-qty-sku="' + p.sku + '" type="text" inputmode="numeric" value="' + l.qty + '" />' +
              '<button data-action="inc-qty" data-sku="' + p.sku + '" aria-label="Tambah">' + icon("plus", 14) + "</button></div>" +
            '<span class="cart-line-price">× ' + (c.price == null ? "—" : fmt.num(c.price)) + "</span>" +
          "</div>" +
          '<button class="line-remove" data-action="remove-line" data-sku="' + p.sku + '" aria-label="Hapus baris">' + icon("trash", 15) + "</button>" +
        "</div>" +
        (c.error ? '<div class="disc-flag" style="background:var(--danger-wash);color:var(--danger)">' + icon("warning", 12) + " Harga " + currentTier().toUpperCase() + " belum diisi</div>" :
          c.disc > 0 ? '<div class="disc-flag">' + icon("tag", 12) + " Diskon " + c.discLabel + " — qty &gt; " + p.discount.minQty + " · −" + fmt.rp(c.disc) + "</div>" : "") +
      "</div>"
    );
  }).join("");
}

function summaryHTML() {
  const t = cartTotals();
  const isAdmin = S.user.role === "admin";
  const hasError = t.lines.some((l) => l.calc.error);
  const canPay = t.lines.length > 0 && !hasError;
  return (
    '<div class="cart-head"><div class="strong">Ringkasan</div><span class="tier tier-' + (t.cust.type === "lembaga" ? "lembaga" : t.cust.type === "rpq" ? "rpq" : "het") + '">' + t.tier.toUpperCase() + "</span></div>" +
    '<div class="summary-body">' +
      '<div class="sum-row"><span class="lbl">Subtotal barang</span><span class="val">' + fmt.rp(t.subtotal) + "</span></div>" +
      (t.danaTotal ? '<div class="sum-row dana"><span class="lbl">' + icon("coins", 15) + "Dana Pembinaan</span><span class=\"val\">" + fmt.rp(t.danaTotal) + "</span></div>" : "") +
      (isAdmin && t.fee > 0 ? '<div class="sum-row"><span class="lbl">Fee RPQ (internal)</span><span class="val" style="color:var(--muted)">' + fmt.rp(t.fee) + "</span></div>" : "") +
      '<div class="sum-total"><div class="row-between"><span class="lbl">Total</span><span class="val">' + fmt.rp(t.total) + "</span></div></div>" +
    "</div>" +
    '<div class="summary-foot">' +
      '<button class="btn btn-primary btn-lg btn-block" data-action="open-payment"' + (canPay ? "" : " disabled") + ">" + icon("register", 20) + "Bayar · F8</button>" +
      '<button class="btn btn-secondary btn-sm btn-block" data-action="hold-cart" data-silent="1" style="margin-top:2px">' + icon("clipboard", 16) + "Simpan draft</button>" +
      '<div class="summary-note">' + icon("info", 12) + " Harga mengikuti tier " + t.tier.toUpperCase() + ". Diskon kuantitas & Dana Pembinaan dihitung otomatis.</div>" +
    "</div>"
  );
}

function mobileBarHTML() {
  const t = cartTotals();
  const canPay = t.lines.length > 0 && !t.lines.some((l) => l.calc.error);
  return (
    '<div class="pmb-total"><div class="l">' + cartUnitCount() + " item · " + tierLabel(t.tier) + '</div><div class="v">' + fmt.rp(t.total) + "</div></div>" +
    '<button class="btn btn-gold" data-action="open-payment"' + (canPay ? "" : " disabled") + ">Bayar</button>"
  );
}

function tierLabel(tier) {
  return { het: "HET", rpq: "RPQ", lembaga: "Lembaga" }[tier] || tier;
}

function refreshKasir() {
  if (S.route !== "kasir") return;
  const cl = $("#catalogList"); if (cl) cl.innerHTML = catalogHTML();
  const cc = $("#cartCount"); if (cc) cc.textContent = cartUnitCount() + " item";
  const lines = $("#cartLines"); if (lines) lines.innerHTML = cartLinesHTML();
  const sp = $("#summaryPanel"); if (sp) sp.innerHTML = summaryHTML();
  const mb = $("#mobileBar"); if (mb) mb.innerHTML = mobileBarHTML();
}

/* ------------------------------------------------------------
   PILIH PELANGGAN
------------------------------------------------------------ */
function openCustomerDialog() {
  S.picker = { q: "", tab: currentCustomer().type };
  renderPicker();
}

function renderPicker() {
  const p = S.picker;
  const tabs = [["umum", "Umum"], ["lembaga", "Lembaga"], ["rpq", "RPQ"]]
    .map(([k, l]) => '<button class="' + (p.tab === k ? "active" : "") + '" data-action="picker-tab" data-tab="' + k + '">' + l + "</button>").join("");
  const rows = pickerRowsHTML();
  const c = currentCustomer();
  openDialog(
    '<div class="dialog picker" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Pilih pelanggan</h3><div class="dh-sub">Tier harga mengikuti jenis pelanggan.</div></div>' +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        '<div class="search mb-8">' + icon("search", 16) + '<input class="input" id="pickSearch" placeholder="Cari nama, instansi, telepon…" value="' + esc(p.q) + '" /></div>' +
        '<div class="segmented mb-16">' + tabs + "</div>" +
        '<div id="pickList">' + (rows || '<div class="empty">' + icon("users", 22) + "<p>Tidak ada pelanggan pada jenis ini.</p></div>") + "</div>" +
        '<div class="info-note mt-16" style="margin-bottom:0">Dipilih: <strong>' + esc(c.name) + "</strong> · " + esc(c.type === "umum" ? "HET" : c.type === "lembaga" ? "Lembaga" : "RPQ") + (c.kecamatan !== "—" ? " · Kec. " + esc(c.kecamatan) : "") + "</div>" +
      "</div>" +
      '<div class="dialog-foot"><button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="close-dialog">Gunakan pelanggan</button></div>' +
    "</div>"
  );
}

function pickerRowsHTML() {
  if (!S.picker) return "";
  const p = S.picker;
  const q = p.q.toLowerCase().trim();
  return CUSTOMERS.filter((c) => c.type === p.tab)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.institution || "").toLowerCase().includes(q) ||
      (c.phone || "").includes(q) || (c.kecamatan || "").toLowerCase().includes(q))
    .map((c) => {
      const sel = c.id === S.customerId;
      const rpq = getRpq(c.kecamatan);
      return (
        '<button class="pick-row' + (sel ? " selected" : "") + '" data-action="pick-customer" data-id="' + c.id + '">' +
          '<span class="pr-ico">' + icon(c.type === "rpq" ? "users" : c.type === "lembaga" ? "home" : "user", 18) + "</span>" +
          '<span class="pr-main"><span class="pr-name">' + esc(c.name) + '</span><span class="pr-sub">' +
            esc(c.type === "umum" ? "Tanpa pendaftaran" : c.kecamatan + (rpq ? " · " + rpq.name : " · belum ada RPQ")) + "</span></span>" +
          '<span class="tier tier-' + (c.type === "lembaga" ? "lembaga" : c.type === "rpq" ? "rpq" : "het") + '">' +
            (c.type === "lembaga" ? "LEMBAGA" : c.type === "rpq" ? "RPQ" : "HET") + "</span>" +
          (sel ? '<span class="badge badge-lunas">' + icon("check", 12) + "</span>" : "") +
        "</button>"
      );
    }).join("");
}

/* ------------------------------------------------------------
   PEMBAYARAN
------------------------------------------------------------ */
function openPaymentDialog() {
  const t = cartTotals();
  if (!t.lines.length) return;
  if (t.lines.some((l) => l.calc.error)) {
    toast("Harga belum lengkap", "Lengkapi harga tier " + t.tier.toUpperCase() + " terlebih dahulu.", "warn");
    return;
  }
  S.pay = { method: "tunai", cash: t.total, account: "", ref: "", note: "", error: null };
  renderPaymentDialog();
}

function renderPaymentDialog() {
  const t = cartTotals();
  const p = S.pay;
  const cashVal = p.method === "tunai" ? p.cash : t.total;
  const change = cashVal - t.total;
  const accounts = BANK_ACCOUNTS.filter((b) => b.active);
  openDialog(
    '<div class="dialog" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Pembayaran · Nota baru</h3><div class="dh-sub">' + esc(t.cust.name) + " · " + t.lines.length + " baris</div></div>" +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        (p.error ? '<div class="danger-note" style="display:flex;gap:8px;align-items:center">' + icon("warning", 16) + "<span>" + esc(p.error) + "</span></div>" : "") +
        '<div class="pay-summary"><span class="lbl">Total tagihan</span><span class="pay-total">' + fmt.rp(t.total) + "</span></div>" +
        '<div class="field"><span class="field-label">Metode pembayaran</span></div>' +
        '<div class="pay-method">' +
          '<div class="method-card' + (p.method === "tunai" ? " active" : "") + '" data-action="pay-method" data-method="tunai">' +
            '<span class="mc-ico">' + icon("coins", 18) + '</span><span><span class="mc-name">Tunai</span><span class="mc-sub">Terima uang & kembalian</span></span></div>' +
          '<div class="method-card' + (p.method === "transfer" ? " active" : "") + '" data-action="pay-method" data-method="transfer">' +
            '<span class="mc-ico">' + icon("bank", 18) + '</span><span><span class="mc-name">Transfer</span><span class="mc-sub">Wajib pilih rekening</span></span></div>' +
        "</div>" +
        (p.method === "tunai"
          ? '<div class="field"><label class="field-label" for="cashInput">Uang diterima</label>' +
              '<div class="input-money"><span class="prefix">Rp</span><input class="input" id="cashInput" inputmode="numeric" value="' + fmt.num(cashVal) + '" /></div>' +
            "</div>" +
            '<div class="change-box"><span class="lbl">Kembalian</span><span class="val" id="changeVal">' + fmt.rp(Math.max(0, change)) + "</span></div>"
          : '<div class="field"><label class="field-label">Rekening tujuan <span class="req">*</span></label>' +
              '<select class="select" id="payAccount"><option value="">Pilih rekening</option>' +
                accounts.map((b) => '<option value="' + b.bank + '"' + (p.account === b.bank ? " selected" : "") + ">" + b.bank + " · " + esc(b.number) + " · " + esc(b.name) + "</option>").join("") +
              "</select>" +
              '<span class="field-hint">Rekening wajib agar rekap bank benar.</span></div>' +
            '<div class="field"><label class="field-label" for="payRef">Nomor referensi (opsional)</label>' +
              '<input class="input" id="payRef" maxlength="50" placeholder="Contoh: TRX-889912" value="' + esc(p.ref) + '" /></div>') +
        '<div class="field" style="margin-bottom:0"><label class="field-label" for="payNote">Catatan (opsional)</label>' +
          '<input class="input" id="payNote" maxlength="200" placeholder="Contoh: kirim lewat ekspedisi" value="' + esc(p.note) + '" /></div>' +
      "</div>" +
      '<div class="dialog-foot"><button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="confirm-payment"' + (p.method === "tunai" && change < 0 ? " disabled" : "") + ">" + icon("check", 18) + "Simpan & cetak</button></div>" +
    "</div>"
  );
}

function confirmPayment() {
  const t = cartTotals();
  const p = S.pay;
  if (p.method === "transfer" && !p.account) {
    p.error = "Pilih rekening tujuan transfer.";
    renderPaymentDialog();
    return;
  }
  const cash = p.method === "tunai" ? Number(p.cash) : t.total;
  if (p.method === "tunai" && cash < t.total) {
    p.error = "Uang diterima kurang dari total tagihan.";
    renderPaymentDialog();
    return;
  }
  const inv = buildInvoice({
    number: nextInvoiceNumber(),
    date: TODAY,
    customerId: S.customerId,
    method: p.method,
    account: p.account,
    cash,
    items: S.cart.map((x) => ({ sku: x.sku, qty: x.qty })),
    cashier: S.user.name,
    note: p.note,
  });
  INVOICES.push(inv);
  // kurangi stok (demo)
  inv.items.forEach((it) => {
    const prod2 = bySku(it.sku);
    if (prod2 && prod2.type === "barang" && prod2.stock != null) prod2.stock = Math.max(0, prod2.stock - it.qty);
  });
  S.cart = [];
  S.customerId = "c-umum";
  S.pay = null;
  closeDialog();
  render();
  showInvoiceSuccess(inv);
}

function showInvoiceSuccess(inv) {
  S.lastInvoice = inv;
  openDialog(
    '<div class="dialog invoice" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Nota terbit</h3><div class="dh-sub">' + esc(inv.number) + " · " + fmt.rp(inv.total) + "</div></div>" +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        '<div class="change-box" style="margin-bottom:14px;background:var(--mint-wash)">' +
          '<span class="lbl" style="display:flex;gap:8px;align-items:center">' + icon("checkCircle", 18) + " Tersimpan. Stok sudah diperbarui.</span>" +
        "</div>" +
        '<div style="border:1px solid var(--line);border-radius:12px;padding:16px;max-height:46vh;overflow:auto;background:var(--paper)">' +
          invoiceHTML(inv, false) +
        "</div>" +
      "</div>" +
      '<div class="dialog-foot">' +
        '<button class="btn btn-secondary" data-action="print-invoice" data-id="' + inv.id + '">' + icon("print", 18) + "Cetak A4</button>" +
        '<button class="btn btn-secondary" data-action="print-thermal" data-id="' + inv.id + '">' + icon("receipt", 18) + "Struk</button>" +
        '<button class="btn btn-secondary" data-action="wa-invoice" data-id="' + inv.id + '">' + icon("whatsapp", 18) + "WhatsApp</button>" +
        '<button class="btn btn-primary" data-action="close-dialog">Selesai</button>' +
      "</div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   DOKUMEN NOTA
------------------------------------------------------------ */
function invoiceHTML(inv, salinan) {
  const c = byCustomer(inv.customerId);
  const toName = c.type === "umum" ? "Pelanggan Umum" : c.institution && c.institution !== "—" ? c.institution : c.name;
  const toAddr = c.address && c.address !== "—" ? c.address : "";
  const rows = inv.items.map((it, i) =>
    "<tr>" +
      '<td class="center">' + (i + 1) + "</td>" +
      '<td class="mono">' + esc(it.sku) + "</td>" +
      "<td>" + esc(it.name) + "</td>" +
      '<td class="num">' + fmt.qty(it.qty) + "</td>" +
      '<td class="center">' + esc(it.unit) + "</td>" +
      '<td class="num">' + fmt.num(it.price) + "</td>" +
      '<td class="num">' + (it.disc ? (it.discLabel.indexOf("%") > -1 ? it.discLabel : fmt.num(it.disc)) : "—") + "</td>" +
      '<td class="num">' + fmt.num(it.net) + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="invoice-doc' + (salinan ? " stamp" : "") + '">' +
      '<div class="inv-head">' +
        '<div class="inv-brand"><img src="assets/logo.png" alt="" /><div class="inv-org">' + esc(PROFILE.name.toUpperCase()) + "<small>" + esc(PROFILE.address) + "<br>Telp. " + esc(PROFILE.phone) + " · " + esc(PROFILE.email) + "</small></div></div>" +
        '<div class="inv-title"><strong>FAKTUR PENJUALAN</strong><span class="inv-no">' + esc(inv.number) + "</span></div>" +
      "</div>" +
      '<div class="inv-parties">' +
        '<div class="to">Kepada<br><span class="who">' + esc(toName) + "</span>" + (toAddr ? "<br>" + esc(toAddr) : "") + (c.kecamatan && c.kecamatan !== "—" ? "<br>Kec. " + esc(c.kecamatan) + ", " + esc(PROFILE.city) : "") + (c.phone ? "<br>" + esc(c.phone) : "") + "</div>" +
        '<div class="inv-meta">' +
          "<div><span>Tanggal</span><span>" + fmt.date(inv.date) + "</span></div>" +
          "<div><span>Kasir</span><span>" + esc(inv.cashier) + "</span></div>" +
          "<div><span>Metode</span><span>" + (inv.method === "tunai" ? "Tunai" : "Transfer " + esc(inv.account)) + "</span></div>" +
          "<div><span>Status</span><span>" + (inv.status === "void" ? "BATAL" : "LUNAS") + "</span></div>" +
        "</div>" +
      "</div>" +
      '<table class="table" style="min-width:0;font-size:12px"><thead><tr><th class="center">No</th><th>Kode</th><th>Nama barang</th><th class="num">Qty</th><th class="center">Sat</th><th class="num">Harga</th><th class="num">Disc</th><th class="num">Jumlah</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<div class="inv-totals">' +
        '<div class="r"><span>Subtotal barang</span><span>' + fmt.num(inv.subtotal) + "</span></div>" +
        (inv.danaTotal ? '<div class="r"><span>Dana Pembinaan</span><span>' + fmt.num(inv.danaTotal) + "</span></div>" : "") +
        '<div class="r total"><span>TOTAL</span><span>' + fmt.num(inv.total) + "</span></div>" +
      "</div>" +
      '<div class="inv-terbilang">Terbilang: ' + esc(terbilang(inv.total)) + "</div>" +
      '<div class="inv-terbilang" style="font-style:normal">Catatan: Barang yang sudah dibeli tidak dapat ditukar.</div>' +
      '<div class="inv-sign">' +
        "<div>Penerima<div class=\"sig-space\"></div>( ................. )</div>" +
        "<div>Kasir<div class=\"sig-space\"></div>( " + esc(inv.cashier) + " )</div>" +
        "<div>Hormat kami<div class=\"sig-space\"></div>( ................. )</div>" +
      "</div>" +
      '<div class="inv-foot">Terima kasih · ' + (salinan ? "SALINAN · " : "") + "dicetak " + fmt.date(TODAY) + " " + fmt.time(NOW_DT) + "</div>" +
    "</div>"
  );
}

function thermalHTML(inv) {
  const c = byCustomer(inv.customerId);
  const lines = inv.items.map((it) =>
    "<div>" + esc(it.name) + "<br>&nbsp;&nbsp;" + fmt.qty(it.qty) + " x " + fmt.num(it.price) + "<span style=\"float:right\">" + fmt.num(it.net) + "</span></div>" +
    (it.disc ? "<div>&nbsp;&nbsp;Disc " + esc(it.discLabel) + "<span style=\"float:right\">-" + fmt.num(it.disc) + "</span></div>" : "")
  ).join("");
  return (
    '<div class="print-thermal" style="padding:6px">' +
      '<div style="text-align:center;font-weight:bold">' + esc(PROFILE.name.toUpperCase()) + "</div>" +
      '<div style="text-align:center">' + esc(PROFILE.address) + "</div>" +
      '<div style="text-align:center">Telp. ' + esc(PROFILE.phone) + "</div>" +
      "<div>--------------------------------</div>" +
      "<div>" + esc(inv.number) + " " + fmt.date(inv.date).slice(0, 5) + " " + fmt.time(NOW_DT) + "</div>" +
      "<div>Kasir: " + esc(inv.cashier) + "</div>" +
      "<div>Pembeli: " + esc(c.name) + "</div>" +
      "<div>--------------------------------</div>" +
      lines +
      "<div>--------------------------------</div>" +
      "<div>Subtotal<span style=\"float:right\">" + fmt.num(inv.subtotal) + "</span></div>" +
      (inv.danaTotal ? "<div>Dana Pembinaan<span style=\"float:right\">" + fmt.num(inv.danaTotal) + "</span></div>" : "") +
      "<div style=\"font-weight:bold;font-size:12pt\">TOTAL<span style=\"float:right\">" + fmt.num(inv.total) + "</span></div>" +
      "<div>" + (inv.method === "tunai" ? "Tunai" : "Transfer") + "<span style=\"float:right\">" + fmt.num(inv.cash) + "</span></div>" +
      (inv.method === "tunai" ? "<div>Kembali<span style=\"float:right\">" + fmt.num(inv.change) + "</span></div>" : "") +
      "<div>--------------------------------</div>" +
      "<div style=\"text-align:center\">Terima kasih</div>" +
      "<div style=\"text-align:center\">Barang dibeli tidak dapat ditukar</div>" +
    "</div>"
  );
}

function printInvoiceById(id, kind) {
  const inv = INVOICES.find((i) => i.id === id);
  if (!inv) return;
  $("#print-root").innerHTML = kind === "thermal" ? thermalHTML(inv) : invoiceHTML(inv, false);
  setTimeout(() => window.print(), 80);
}

function waInvoice(id) {
  const inv = INVOICES.find((i) => i.id === id);
  if (!inv) return;
  const c = byCustomer(inv.customerId);
  if (!c.phone) {
    toast("Nomor WhatsApp belum ada", "Pelanggan ini belum punya nomor telepon.", "warn");
    return;
  }
  const phone = "62" + c.phone.replace(/\D/g, "").replace(/^0/, "");
  const text =
    "Assalamu'alaikum " + c.name + ",\n\n" +
    "Terima kasih telah berbelanja di " + PROFILE.name + ".\n\n" +
    "No. nota: " + inv.number + "\n" +
    "Tanggal: " + fmt.date(inv.date) + "\n" +
    "Total: " + fmt.rp(inv.total) + "\n" +
    "Metode: " + (inv.method === "tunai" ? "Tunai" : "Transfer " + inv.account) + "\n\n" +
    "Barang yang sudah dibeli tidak dapat ditukar. Terima kasih.";
  window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(text), "_blank");
  toast("Membuka WhatsApp", "Tekan kirim di aplikasi WhatsApp untuk mengirim nota.", "info");
}
