/* ============================================================
   Tilawati Store — views-dashboard.js
   Dashboard per peran
   ============================================================ */
"use strict";

function metricCard(label, value, sub, ico, route, tone) {
  return (
    '<div class="metric' + (route ? " is-clickable" : "") + '"' + (route ? ' data-action="navigate" data-route="' + route + '" role="button" tabindex="0"' : "") + ">" +
      '<div class="metric-top"><span class="metric-label">' + esc(label) + "</span>" +
        '<span class="metric-ico"' + (tone ? ' style="background:var(--' + tone + '-wash);color:var(--' + tone + ')"' : "") + ">" + icon(ico, 18) + "</span></div>" +
      '<div class="metric-value">' + value + "</div>" +
      (sub ? '<div class="metric-sub">' + sub + "</div>" : "") +
    "</div>"
  );
}

function viewDashboard() {
  if (S.user.role === "kasir") return dashKasir();
  if (S.user.role === "vendor") return dashVendor();
  return dashManager();
}

/* ------------------------------------------------------------
   Dashboard Admin / Pengurus
------------------------------------------------------------ */
function dashManager() {
  const my = S.user.role;
  const dec = deferredInvoices("2026-12");
  const todayInv = issuedInvoices().filter((i) => i.date === TODAY);
  const monthGross = sum(dec, "grossProfit");
  const monthSub = sum(dec, "subtotal");
  const monthDana = sum(dec, "danaTotal");
  const margin = monthSub ? (monthGross / monthSub) * 100 : 0;
  const feePending = sum(issuedInvoices().filter((i) => i.fee > 0 && !i.feeSettled), "fee");
  const lowStock = PRODUCTS.filter((p) => p.type === "barang" && p.stock != null && p.stock <= p.minStock);
  const incomplete = PRODUCTS.filter((p) => p.prices.het == null || p.prices.rpq == null || p.prices.lembaga == null);
  const monthExp = sum(EXPENSES.filter((e) => e.status === "posted" && e.date.startsWith("2026-12")), "amount");
  const recent = issuedInvoices().slice().sort((a, b) =>
    a.date === b.date ? (a.number < b.number ? 1 : -1) : a.date < b.date ? 1 : -1
  ).slice(0, 5);

  const attention = [];
  if (lowStock.length) attention.push({ tone: "warning", ico: "warning", title: lowStock.length + " produk di bawah stok minimum", sub: "Segera ajukan pemesanan ke Pusat.", route: "stok" });
  if (incomplete.length) attention.push({ tone: "info", ico: "info", title: incomplete.length + " SKU belum punya harga lengkap", sub: "Tier kosong tidak dapat dijual.", route: "produk" });
  attention.push({ tone: "info", ico: "receipt", title: "1 nota belum dicetak", sub: "ALH/202612/0026 · 02/12/2026", route: "laporan" });
  if (feePending > 0) attention.push({ tone: "warning", ico: "coins", title: "Fee RPQ belum diserahkan", sub: fmt.rp(feePending) + " pada beberapa kecamatan.", route: "pelanggan" });

  const top = topProducts();

  return (
    '<div class="page-head">' +
      '<div><h1 class="page-title">Dashboard</h1><p class="page-sub">Ringkasan operasional ' + esc(TENANT.name) + " · " + (my === "pengurus" ? "baca-saja" : "Admin") + "</p></div>" +
      '<div class="page-actions">' +
        '<span class="chip" data-action="noop">' + icon("calendar", 16) + "Desember 2026" + icon("chevronDown", 16) + "</span>" +
        '<button class="btn btn-primary" data-action="navigate" data-route="kasir">' + icon("register", 18) + '<span class="btn-text">Buka Kasir</span></button>' +
      "</div>" +
    "</div>" +
    '<div class="metric-grid mb-16">' +
      metricCard("Penjualan hari ini", fmt.rp(sum(todayInv, "total")), todayInv.length + " nota", "register", "laporan") +
      metricCard("Laba kotor Desember", fmt.rp(monthGross), "margin " + fmt.pct(margin), "chart", "laporan") +
      metricCard("Dana Pembinaan", fmt.rp(monthDana), dec.length + " nota bulan ini", "coins", "laporan") +
      metricCard("Fee RPQ tertunda", fmt.rp(feePending), feePending ? "belum diserahkan" : "semua sudah diserahkan", "users", "pelanggan") +
      metricCard("Stok minimum", lowStock.length + " produk", lowStock.length ? "perlu dipesan ulang" : "stok aman", "warning", "stok") +
      metricCard("Harga belum lengkap", incomplete.length + " SKU", "tier harga kosong", "info", "produk") +
      metricCard("Laba bersih " + PERIOD.code, fmt.rp(PERIOD.net), "periode berjalan", "pie", "keuntungan") +
      metricCard("Pengeluaran Desember", fmt.rp(monthExp), EXPENSES.filter((e) => e.status === "posted" && e.date.startsWith("2026-12")).length + " transaksi posted", "receipt", "pengeluaran") +
      metricCard("Omzet Desember", fmt.rp(monthSub), dec.length + " nota issued", "wallet", "laporan") +
    "</div>" +
    '<div class="dash-grid">' +
      '<div class="stack">' +
        '<div class="card">' +
          '<div class="card-head"><h3>Penjualan 14 hari terakhir</h3><span class="badge badge-neutral">' + icon("chart", 12) + " Omzet</span></div>" +
          '<div class="card-body chart">' + chartHTML() + "</div>" +
        "</div>" +
        '<div class="card">' +
          '<div class="card-head"><h3>Nota terakhir</h3><button class="btn btn-ghost btn-sm" data-action="navigate" data-route="laporan">Lihat semua ' + icon("arrowRight", 16) + "</button></div>" +
          '<div class="table-wrap">' + invoiceTableHTML(recent) + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>Perlu perhatian</h3></div><div class="card-body" style="padding-top:4px;padding-bottom:4px">' +
          '<div class="attention-list">' + attention.map(attentionRow).join("") + "</div></div></div>" +
        '<div class="card"><div class="card-head"><h3>Produk terlaris · 30 hari</h3></div><div class="card-body" style="padding-top:4px;padding-bottom:4px">' +
          top.map((t, i) =>
            '<div class="list-row"><span class="lr-ico">' + (i + 1) + '</span><div class="lr-main"><div class="lr-title">' + esc(t.name) + '</div><div class="lr-sub">' + fmt.qty(t.qty) + " " + esc(t.unit) + " terjual</div></div>" +
            '<div class="right"><div class="strong num">' + fmt.rp(t.omzet) + "</div></div></div>"
          ).join("") +
        "</div></div>" +
        (my === "admin"
          ? '<div class="card"><div class="card-body"><div class="row-between"><div><div class="card-title">Peran ganda</div><div class="small muted mt-4">Bagus AR juga pemilik 10 lembar saham.</div></div><button class="btn btn-secondary btn-sm" data-action="switch-role-open">Lihat sebagai pemilik</button></div></div></div>'
          : "") +
      "</div>" +
    "</div>"
  );
}

function attentionRow(a) {
  return (
    '<div class="attention-item">' +
      '<span class="ai-ico ' + (a.tone === "info" ? "info" : a.tone === "danger" ? "danger" : "") + '">' + icon(a.ico, 16) + "</span>" +
      '<div class="ai-body"><div class="ai-title">' + esc(a.title) + '</div><div class="ai-sub">' + esc(a.sub) + "</div></div>" +
      (a.route ? '<button class="btn btn-ghost btn-sm" data-action="navigate" data-route="' + a.route + '" aria-label="Buka">' + icon("chevronRight", 16) + "</button>" : "") +
    "</div>"
  );
}

function chartHTML() {
  const max = Math.max.apply(null, CHART.map((c) => c.value)) || 1;
  const bars = CHART.map((c) => {
    const h = Math.round((c.value / max) * 100);
    return (
      '<div class="chart-bar" title="' + c.day + " · " + fmt.rp(c.value) + '">' +
        '<div class="fill" style="height:' + Math.max(h, c.value ? 4 : 1) + '%;' + (c.value ? "" : "background:var(--line-strong)") + '"></div>' +
        '<span class="lbl">' + c.day + "</span>" +
      "</div>"
    );
  }).join("");
  return '<div class="chart-bars">' + bars + '</div><div class="chart-legend"><span class="lg"><span class="sw"></span>Omzet harian</span><span class="muted">Nilai penuh tampil saat kursor diarahkan</span></div>';
}

function topProducts() {
  const map = {};
  deferredInvoices("2026-12").forEach((inv) => {
    inv.items.forEach((it) => {
      if (!map[it.sku]) map[it.sku] = { sku: it.sku, name: it.name, unit: it.unit, qty: 0, omzet: 0 };
      map[it.sku].qty += it.qty;
      map[it.sku].omzet += it.net;
    });
  });
  return Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 5);
}

function invoiceTableHTML(list) {
  const rows = list.map((inv) => {
    const c = byCustomer(inv.customerId);
    return (
      "<tr>" +
        '<td class="cell-primary"><span class="mono strong">' + esc(inv.number) + '</span><span class="cell-sub">' + fmt.date(inv.date) + "</span></td>" +
        '<td data-label="Pembeli">' + esc(c.name) + '<span class="cell-sub">' + esc(TYPE_LABEL[c.type]) + "</span></td>" +
        '<td data-label="Metode"><span class="badge ' + (inv.method === "transfer" ? "badge-transfer" : "badge-tunai") + '">' + (inv.method === "transfer" ? "TRANSFER" : "TUNAI") + "</span></td>" +
        '<td data-label="Total" class="num strong">' + fmt.rp(inv.total) + "</td>" +
      "</tr>"
    );
  }).join("");
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>No. nota</th><th>Pembeli</th><th>Metode</th><th class=\"num\">Total</th>" +
    "</tr></thead><tbody>" + rows + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   Dashboard Kasir (ringkas, tanpa laba/fee)
------------------------------------------------------------ */
function dashKasir() {
  const mine = issuedInvoices().filter((i) => i.cashier === S.user.name);
  const todayMine = mine.filter((i) => i.date === TODAY);
  const lowStock = PRODUCTS.filter((p) => p.type === "barang" && p.stock != null && p.stock <= p.minStock);
  return (
    '<div class="page-head"><div><h1 class="page-title">Selamat datang, ' + esc(S.user.name.split(" ")[0]) + "</h1><p class=\"page-sub\">Ringkasan transaksi Anda hari ini · " + esc(TENANT.name) + "</p></div>" +
      '<div class="page-actions"><button class="btn btn-primary" data-action="navigate" data-route="kasir">' + icon("register", 18) + "Buka Kasir</button></div></div>" +
    '<div class="metric-grid mb-16">' +
      metricCard("Penjualan Anda hari ini", fmt.rp(sum(todayMine, "total")), todayMine.length + " nota", "register", "kasir") +
      metricCard("Nota bulan ini", mine.length + " nota", fmt.rp(sum(mine, "total")) + " total", "receipt", "kasir") +
      metricCard("Stok menipis", lowStock.length + " produk", "cek sebelum menjual", "warning", "stok") +
    "</div>" +
    '<div class="card mb-16"><div class="card-head"><h3>Nota terakhir Anda</h3></div><div class="table-wrap">' +
      (mine.length ? invoiceTableHTML(mine.slice(0, 5)) : '<div class="empty"><div class="empty-ico">' + icon("receipt", 24) + "</div><h4>Belum ada transaksi hari ini</h4><p>Mulai dari Kasir untuk mencatat penjualan pertama.</p><button class=\"btn btn-primary\" data-action=\"navigate\" data-route=\"kasir\">Buka Kasir</button></div>") +
    "</div></div>" +
    '<div class="card"><div class="card-body"><div class="info-note" style="margin:0">' + icon("info", 16) + " Harga modal, laba, dan fee RPQ tidak ditampilkan untuk peran Kasir. Hubungi Admin untuk pertanyaan harga khusus.</div></div></div>"
  );
}

/* ------------------------------------------------------------
   Dashboard Vendor (teknis)
------------------------------------------------------------ */
function dashVendor() {
  const counts = [
    { l: "Produk aktif", v: PRODUCTS.filter((p) => p.active).length, i: "books" },
    { l: "Nota tersimpan", v: INVOICES.length, i: "receipt" },
    { l: "Pengguna", v: Object.keys(USERS).length, i: "users" },
    { l: "Log audit", v: AUDIT.length, i: "shield" },
  ];
  return (
    '<div class="page-head"><div><h1 class="page-title">Dashboard teknis</h1><p class="page-sub">Pemeliharaan & audit · platform</p></div>' +
      '<div class="page-actions"><span class="badge badge-lunas">' + icon("checkCircle", 12) + " Sistem normal</span></div></div>" +
    '<div class="grid-4 mb-16">' + counts.map((c) => metricCard(c.l, String(c.v), "data demo", c.i)).join("") + "</div>" +
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h3>Status layanan</h3></div><div class="card-body">' +
        '<div class="kv"><span class="k">Versi aplikasi</span><span class="v">v1.2 · build 2026.12.10</span></div>' +
        '<div class="kv"><span class="k">Basis data</span><span class="v">Neon PostgreSQL · sehat</span></div>' +
        '<div class="kv"><span class="k">Hosting</span><span class="v">Cloudflare Pages · edge</span></div>' +
        '<div class="kv"><span class="k">Pencadangan terakhir</span><span class="v">10/12/2026 02:00 WIB</span></div>' +
        '<div class="kv"><span class="k">Zona waktu</span><span class="v">Asia/Jakarta</span></div>' +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h3>Aktivitas terakhir</h3><button class="btn btn-ghost btn-sm" data-action="navigate" data-route="audit">Jejak audit ' + icon("arrowRight", 16) + "</button></div><div class=\"card-body\" style=\"padding-top:4px;padding-bottom:4px\">" +
        AUDIT.slice(0, 5).map(auditRow).join("") +
      "</div></div>" +
    "</div>" +
    '<div class="warn-note mt-16" style="margin-bottom:0">' + icon("info", 16) + " Peran Vendor tidak dapat membuat atau mengubah transaksi bisnis. Akses hanya untuk pemeliharaan teknis dan audit.</div>"
  );
}

function auditRow(a) {
  return (
    '<div class="list-row"><span class="lr-ico">' + icon(auditIcon(a.action), 16) + "</span>" +
      '<div class="lr-main"><div class="lr-title">' + esc(a.user) + " " + esc(a.detail) + '</div><div class="lr-sub">' + fmt.date(a.at.slice(0, 10)) + " · " + fmt.time(a.at) + " · " + esc(a.action) + "</div></div></div>"
  );
}

function auditIcon(action) {
  if (action.indexOf("invoice") === 0) return "receipt";
  if (action.indexOf("price") === 0) return "tag";
  if (action.indexOf("login") === 0) return "lock";
  if (action.indexOf("expense") === 0) return "wallet";
  if (action.indexOf("stock") === 0) return "package";
  if (action.indexOf("distribution") === 0 || action.indexOf("period") === 0) return "pie";
  if (action.indexOf("fee") === 0) return "coins";
  if (action.indexOf("user") === 0) return "users";
  return "shield";
}
