/* ============================================================
   Tilawati Store — views-platform.js
   Halaman khusus Superadmin (pemilik SaaS):
   ringkasan platform, tenant, tagihan, paket, jejak platform.
   ============================================================ */
"use strict";

const PLATFORM_MRR = [
  { m: "Agu", v: 49000 },
  { m: "Sep", v: 148000 },
  { m: "Okt", v: 346000 },
  { m: "Nov", v: 395000 },
  { m: "Des", v: 395000 },
];

/* ------------------------------------------------------------
   RINGKASAN PLATFORM
------------------------------------------------------------ */
function viewPlatform() {
  const st = platformStats();
  const attention = [];
  TENANTS.filter((t) => t.status === "trial").forEach((t) => {
    attention.push({ tone: "info", ico: "calendar", title: t.name + " masih trial", sub: "Berakhir " + fmt.date(t.periodEnd) + " · hubungi untuk konversi.", tenant: t.slug });
  });
  TENANTS.filter((t) => t.status === "grace").forEach((t) => {
    attention.push({ tone: "warning", ico: "warning", title: t.name + " lewat jatuh tempo", sub: "Periode berakhir " + fmt.date(t.periodEnd) + " · masih bisa dipakai.", tenant: t.slug });
  });
  TENANTS.filter((t) => t.status === "read_only").forEach((t) => {
    attention.push({ tone: "danger", ico: "lock", title: t.name + " dalam mode baca-saja", sub: "Menunggak sejak " + fmt.date(t.periodEnd) + " · transaksi terkunci.", tenant: t.slug });
  });

  const openInvoices = SAAS_INVOICES.filter((i) => i.status !== "paid");
  const openTotal = openInvoices.reduce((n, i) => n + i.amount, 0);
  const recent = SAAS_INVOICES.slice(0, 5);

  return (
    '<div class="page-head">' +
      '<div><h1 class="page-title">Ringkasan platform</h1>' +
        '<p class="page-sub">Semua tenant Tilawati Store · pemilik SaaS</p></div>' +
      '<div class="page-actions">' +
        '<span class="chip" data-action="noop">' + icon("calendar", 16) + "Desember 2026</span>" +
        '<button class="btn btn-primary" data-action="tenant-new-open">' + icon("plus", 18) + "Tambah tenant</button>" +
      "</div>" +
    "</div>" +

    '<div class="metric-grid mb-16">' +
      metricCard("MRR", fmt.rp(st.mrr), st.active + " tenant berbayar", "coins", "tagihan") +
      metricCard("Tenant aktif", String(st.active), "dari " + st.total + " terdaftar", "home", "tenant") +
      metricCard("Trial berjalan", String(st.trial), st.trial ? "perlu di-follow up" : "tidak ada trial", "calendar", "tenant") +
      metricCard("Perlu tindakan", String(attention.length), "trial, tenggang, baca-saja", "warning", "tenant") +
      metricCard("ARR", fmt.rp(st.arr), "proyeksi 12 bulan", "chart", "tagihan") +
      metricCard("ARPU", fmt.rp(st.arpu), "rata-rata per tenant", "users", "tenant") +
      metricCard("Add-on saham", st.equityTenants + " tenant", fmt.rp(ADDON_EQUITY_PRICE) + "/bln per tenant", "pie", "paket") +
      metricCard("Pendaftar Desember", String(st.newThisMonth), "tenant baru bulan ini", "userPlus", "tenant") +
      metricCard("Tagihan terbuka", String(openInvoices.length), fmt.rp(openTotal) + " belum masuk", "receipt", "tagihan") +
    "</div>" +

    '<div class="dash-grid">' +
      '<div class="stack">' +
        '<div class="card">' +
          '<div class="card-head"><h3>MRR 5 bulan terakhir</h3><span class="badge badge-neutral">' + icon("chart", 12) + " Berulang</span></div>" +
          '<div class="card-body chart">' + platformChartHTML() + "</div>" +
        "</div>" +
        '<div class="card">' +
          '<div class="card-head"><h3>Tagihan terbaru</h3>' +
            '<button class="btn btn-ghost btn-sm" data-action="navigate" data-route="tagihan">Lihat semua ' + icon("arrowRight", 16) + "</button></div>" +
          '<div class="table-wrap">' + saasInvoiceTableHTML(recent, false) + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>Perlu tindakan</h3>' +
          (attention.length ? '<span class="badge badge-warning">' + attention.length + "</span>" : "") +
          "</div>" +
          '<div class="card-body" style="padding-top:4px;padding-bottom:4px">' +
            (attention.length
              ? '<div class="attention-list">' + attention.map(platformAttentionRow).join("") + "</div>"
              : '<div class="small muted" style="padding:12px 0">Semua tenant sehat. Tidak ada yang perlu ditindak.</div>') +
          "</div></div>" +
        '<div class="card"><div class="card-head"><h3>Aktivitas platform</h3>' +
          '<button class="btn btn-ghost btn-sm" data-action="navigate" data-route="audit-platform">Semua ' + icon("arrowRight", 16) + "</button></div>" +
          '<div class="card-body" style="padding-top:4px;padding-bottom:4px">' +
            PLATFORM_EVENTS.slice(0, 5).map(platformEventRow).join("") +
          "</div></div>" +
        '<div class="card"><div class="card-body"><div class="row-between">' +
          '<div><div class="card-title">' + openInvoices.length + " tagihan terbuka</div>" +
          '<div class="small muted mt-4">Nilai ' + fmt.rp(openInvoices.reduce((n, i) => n + i.amount, 0)) + " belum masuk.</div></div>" +
          '<button class="btn btn-secondary btn-sm" data-action="navigate" data-route="tagihan">Tindak lanjut</button>' +
        "</div></div></div>" +
      "</div>" +
    "</div>"
  );
}

function platformChartHTML() {
  const max = Math.max.apply(null, PLATFORM_MRR.map((c) => c.v)) || 1;
  const bars = PLATFORM_MRR.map((c) => {
    const h = Math.round((c.v / max) * 100);
    return (
      '<div class="chart-bar" title="' + c.m + " · " + fmt.rp(c.v) + '">' +
        '<div class="fill" style="height:' + Math.max(h, 4) + '%"></div>' +
        '<span class="lbl">' + c.m + "</span>" +
      "</div>"
    );
  }).join("");
  return (
    '<div class="chart-bars">' + bars + "</div>" +
    '<div class="chart-legend"><span class="lg"><span class="sw"></span>MRR (pendapatan berulang)</span>' +
      '<span class="muted">Arahkan kursor untuk nilai per bulan</span></div>'
  );
}

function platformAttentionRow(a) {
  return (
    '<div class="attention-item">' +
      '<span class="ai-ico ' + (a.tone === "danger" ? "danger" : a.tone === "info" ? "info" : "") + '">' + icon(a.ico, 16) + "</span>" +
      '<div class="ai-body"><div class="ai-title">' + esc(a.title) + '</div><div class="ai-sub">' + esc(a.sub) + "</div></div>" +
      '<button class="btn btn-ghost btn-sm" data-action="tenant-open" data-tenant="' + esc(a.tenant) + '" aria-label="Kelola tenant">' + icon("chevronRight", 16) + "</button>" +
    "</div>"
  );
}

function platformEventRow(e) {
  const ico = { payment: "coins", plan: "tag", status: "warning", signup: "userPlus", module: "pie" }[e.kind] || "shield";
  return (
    '<div class="list-row">' +
      '<span class="lr-ico">' + icon(ico, 16) + "</span>" +
      '<div class="lr-main"><div class="lr-title">' + esc(e.title) + '</div>' +
        '<div class="lr-sub">' + esc(e.sub) + " · " + fmt.date(e.at.slice(0, 10)) + " " + fmt.time(e.at) + "</div></div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   DAFTAR TENANT
------------------------------------------------------------ */
function viewTenants() {
  return (
    '<div class="page-head"><div><h1 class="page-title">Tenant</h1>' +
      '<p class="page-sub">Toko & cabang yang memakai Tilawati Store</p></div>' +
      '<div class="page-actions">' +
        '<button class="btn btn-secondary" data-action="navigate" data-route="tagihan">' + icon("receipt", 18) + "Lihat tagihan</button>" +
        '<button class="btn btn-primary" data-action="tenant-new-open">' + icon("plus", 18) + "Tambah tenant</button></div>" +
    "</div>" +
    '<div class="filters">' +
      '<div class="search grow">' + icon("search", 16) +
        '<input class="input" id="tenantSearch" placeholder="Cari nama, kota, atau pemilik…" value="' + esc(S.tenantQuery || "") + '" autocomplete="off" /></div>' +
      '<div class="segmented">' +
        [["all", "Semua"], ["active", "Aktif"], ["trial", "Trial"], ["risk", "Bermasalah"]].map(([k, l]) =>
          '<button class="' + ((S.tenantFilter || "all") === k ? "active" : "") + '" data-action="tenant-filter" data-filter="' + k + '">' + l + "</button>"
        ).join("") +
      "</div>" +
    "</div>" +
    '<div class="card mb-16"><div class="table-wrap" id="tenantTableWrap">' + tenantTableHTML() + "</div></div>" +
    '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) +
      " Klik <strong>Kelola</strong> untuk mengubah paket, status, atau modul. Tombol <strong>Masuk</strong> membuka aplikasi dari sisi tenant tersebut (mode superadmin)." +
    "</div>"
  );
}

function tenantList() {
  const q = (S.tenantQuery || "").toLowerCase().trim();
  const f = S.tenantFilter || "all";
  return TENANTS.filter((t) => {
    if (f === "active" && t.status !== "active") return false;
    if (f === "trial" && t.status !== "trial") return false;
    if (f === "risk" && !["grace", "read_only", "suspended"].includes(t.status)) return false;
    if (!q) return true;
    return (t.name + " " + t.city + " " + t.owner).toLowerCase().indexOf(q) !== -1;
  });
}

function tenantTableHTML() {
  const list = tenantList();
  if (!list.length) {
    return (
      '<div class="empty">' + icon("search", 22) +
        "<h4>Tidak ada tenant yang cocok</h4><p>Ubah kata kunci atau filter status.</p></div>"
    );
  }
  const rows = list.map((t) => {
    const p = planOfTenant(t);
    return (
      "<tr>" +
        '<td class="cell-primary"><span class="strong">' + esc(t.name) + '</span><span class="cell-sub">' + esc(t.city) + " · " + esc(t.owner) + "</span></td>" +
        '<td data-label="Paket"><span class="badge ' + (t.plan === "lengkap" ? "badge-transfer" : "badge-neutral") + '">' + esc(p ? p.name : t.plan) + "</span>" +
          (t.modules && t.modules.equity_sharing ? '<span class="badge badge-tunai" style="margin-left:6px">+ Saham</span>' : "") + "</td>" +
        '<td data-label="Status">' + tenantStatusBadge(t.status) + "</td>" +
        '<td data-label="Pengguna" class="num">' + t.users + "</td>" +
        '<td data-label="Produk" class="num">' + t.products + "</td>" +
        '<td data-label="Berakhir">' + fmt.date(t.periodEnd) + '<span class="cell-sub">aktif ' + fmt.date(t.lastActive) + "</span></td>" +
        '<td data-label="MRR" class="num strong">' + (tenantMrr(t) ? fmt.rp(tenantMrr(t)) : "—") + "</td>" +
        '<td class="num">' +
          '<button class="btn btn-ghost btn-sm" data-action="tenant-impersonate" data-tenant="' + esc(t.slug) + '" title="Masuk sebagai admin tenant">' + icon("eye", 16) + " Masuk</button> " +
          '<button class="btn btn-secondary btn-sm" data-action="tenant-open" data-tenant="' + esc(t.slug) + '">Kelola</button>' +
        "</td>" +
      "</tr>"
    );
  }).join("");
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>Tenant</th><th>Paket</th><th>Status</th><th class=\"num\">Pengguna</th><th class=\"num\">Produk</th><th>Berakhir</th><th class=\"num\">MRR</th><th></th>" +
    "</tr></thead><tbody>" + rows + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   TAGIHAN & LANGGANAN
------------------------------------------------------------ */
function viewTagihan() {
  const paid = SAAS_INVOICES.filter((i) => i.status === "paid");
  const open = SAAS_INVOICES.filter((i) => i.status !== "paid");
  const st = platformStats();
  return (
    '<div class="page-head"><div><h1 class="page-title">Tagihan & langganan</h1>' +
      '<p class="page-sub">Penagihan bulanan seluruh tenant</p></div>' +
      '<div class="page-actions">' +
        '<button class="btn btn-secondary" data-action="navigate" data-route="tenant">' + icon("home", 18) + "Daftar tenant</button>" +
        '<button class="btn btn-primary" data-action="toast-demo" data-title="Ekspor tagihan disiapkan">' + icon("download", 18) + "Ekspor CSV</button>" +
      "</div></div>" +
    '<div class="metric-grid mb-16">' +
      metricCard("MRR", fmt.rp(st.mrr), "pendapatan berulang", "coins") +
      metricCard("Tertagih bulan ini", fmt.rp(paid.reduce((n, i) => n + i.amount, 0)), paid.length + " tagihan lunas", "checkCircle") +
      metricCard("Terbuka", fmt.rp(open.reduce((n, i) => n + i.amount, 0)), open.length + " tagihan belum lunas", "warning") +
      metricCard("Risiko churn", String(st.risk), "tenant bermasalah", "xCircle") +
    "</div>" +
    '<div class="card mb-16"><div class="card-head"><h3>Semua tagihan</h3>' +
      '<span class="badge badge-neutral">' + SAAS_INVOICES.length + " baris</span></div>" +
      '<div class="table-wrap">' + saasInvoiceTableHTML(SAAS_INVOICES, true) + "</div></div>" +
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h3>Reminder otomatis</h3></div><div class="card-body">' +
        '<div class="kv"><span class="k">H-3 sebelum jatuh tempo</span><span class="v">Email + WhatsApp</span></div>' +
        '<div class="kv"><span class="k">H+1 lewat jatuh tempo</span><span class="v">Masa tenggang 7 hari</span></div>' +
        '<div class="kv"><span class="k">H+8</span><span class="v">Mode baca-saja</span></div>' +
        '<div class="kv"><span class="k">H+30</span><span class="v">Ditangguhkan</span></div>' +
        '<div class="info-note mt-8" style="margin-bottom:0">' + icon("info", 16) + " Kasir & struk tetap terbuka selama masa tenggang; yang berhenti hanya fitur tambahan." +
        "</div></div></div>" +
      '<div class="card"><div class="card-head"><h3>Catatan penagihan</h3></div><div class="card-body">' +
        '<div class="kv"><span class="k">Metode</span><span class="v">Transfer, QRIS, VA</span></div>' +
        '<div class="kv"><span class="k">PPN</span><span class="v">Belum termasuk</span></div>' +
        '<div class="kv"><span class="k">Diskon tahunan</span><span class="v">10 bayar / 12 bulan</span></div>' +
        '<div class="small muted mt-8">Integrasi payment gateway (Midtrans/Xendit) belum dipasang — penandaan lunas masih manual untuk demo.</div>' +
      "</div></div>" +
    "</div>"
  );
}

function saasInvoiceTableHTML(list, withAction) {
  const rows = list.map((inv) => {
    const t = findTenant(inv.slug);
    return (
      "<tr>" +
        '<td class="cell-primary"><span class="mono strong">' + esc(inv.no) + '</span><span class="cell-sub">' + esc(inv.method) + "</span></td>" +
        '<td data-label="Tenant">' + esc(t ? t.name : inv.slug) + '<span class="cell-sub">' + esc(t ? t.city : "") + "</span></td>" +
        '<td data-label="Paket"><span class="badge ' + (inv.plan === "lengkap" ? "badge-transfer" : "badge-neutral") + '">' +
          esc((planOfTenant({ plan: inv.plan }) || {}).name || inv.plan) + "</span></td>" +
        '<td data-label="Periode" class="small">' + fmt.date(inv.periodStart) + " – " + fmt.date(inv.periodEnd) + "</td>" +
        '<td data-label="Nominal" class="num strong">' + fmt.rp(inv.amount) + "</td>" +
        '<td data-label="Status">' + saasInvoiceBadge(inv.status) +
          (inv.paidAt ? '<span class="cell-sub">' + fmt.date(inv.paidAt) + "</span>" : "") + "</td>" +
        (withAction
          ? '<td class="num">' + (inv.status === "paid"
              ? '<span class="small muted">—</span>'
              : '<button class="btn btn-secondary btn-sm" data-action="invoice-paid" data-invoice="' + esc(inv.no) + '">' + icon("check", 16) + " Tandai lunas</button>") + "</td>"
          : "") +
      "</tr>"
    );
  }).join("");
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>No. tagihan</th><th>Tenant</th><th>Paket</th><th>Periode</th><th class=\"num\">Nominal</th><th>Status</th>" +
      (withAction ? "<th></th>" : "") +
    "</tr></thead><tbody>" + rows + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   PAKET & HARGA
------------------------------------------------------------ */
function viewPaketAdmin() {
  const cards = ["basic", "lengkap"].map((k) => {
    const p = PLANS[k];
    const count = TENANTS.filter((t) => t.plan === k && t.status === "active").length;
    return (
      '<div class="plan-card">' +
        '<div class="plan-name">' + esc(p.name) + "</div>" +
        '<div class="plan-price num">Rp' + fmt.num(p.price) + '<span>/bulan</span></div>' +
        '<div class="small muted">' + esc(p.tagline) + "</div>" +
        '<ul class="plan-list">' + p.includes.map((f) => "<li>" + icon("check", 14) + esc(f) + "</li>").join("") +
          p.excludes.map((f) => '<li class="off">' + icon("close", 14) + esc(f) + "</li>").join("") + "</ul>" +
        '<div class="stat-strip" style="justify-content:space-between"><div class="ss-item"><div class="ss-l">Tenant aktif</div><div class="ss-v">' + count + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Kontribusi MRR</div><div class="ss-v num">' + fmt.rp(count * p.price) + "</div></div></div>" +
      "</div>"
    );
  }).join("");

  return (
    '<div class="page-head"><div><h1 class="page-title">Paket & harga</h1>' +
      '<p class="page-sub">Katalog yang dipakai seluruh tenant · harga perkenalan</p></div>' +
      '<div class="page-actions"><button class="btn btn-secondary" data-action="toast-demo" data-title="Katalog paket dikunci di demo">' + icon("clipboard", 18) + "Riwayat perubahan harga</button></div></div>" +
    '<div class="plan-grid mb-16">' + cards + "</div>" +
    '<div class="grid-2 mb-16">' +
      '<div class="card"><div class="card-head"><h3>Add-on: Pembagian Saham</h3><span class="badge badge-tunai">Modul khusus</span></div><div class="card-body">' +
        '<div class="plan-price num">Rp' + fmt.num(ADDON_EQUITY_PRICE) + '<span>/bulan</span></div>' +
        '<div class="small muted mb-8">Tidak termasuk paket mana pun. Menyalakan modul otomatis memunculkan peran Pemilik Saham di tenant tersebut.</div>' +
        '<div class="kv"><span class="k">Tenant aktif</span><span class="v">' + platformStats().equityTenants + " tenant</span></div>" +
        '<div class="kv"><span class="k">Pendapatan add-on</span><span class="v num">' + fmt.rp(platformStats().equityTenants * ADDON_EQUITY_PRICE) + "/bln</span></div>" +
        '<div class="info-note mt-8" style="margin-bottom:0">' + icon("info", 16) + " Modul opsional untuk cabang/toko dengan struktur pemodal atau pembagian saham; dijual terpisah ke tenant yang butuh." +
        "</div></div></div>" +
      '<div class="card"><div class="card-head"><h3>Catatan harga</h3></div><div class="card-body">' +
        '<div class="kv"><span class="k">Sifat harga</span><span class="v">Perkenalan (bukan permanen)</span></div>' +
        '<div class="kv"><span class="k">Diskon tahunan</span><span class="v">10 bayar untuk 12 bulan</span></div>' +
        '<div class="kv"><span class="k">Trial</span><span class="v">14 hari, tanpa kartu</span></div>' +
        '<div class="kv"><span class="k">PPN</span><span class="v">Belum termasuk</span></div>' +
        '<div class="kv"><span class="k">Grace period</span><span class="v">7 hari</span></div>' +
        '<div class="small muted mt-8">Paket Basic dan Lengkap memakai mesin yang sama; perbedaannya hanya gerbang fitur. Kasir, struk, dan kepemilikan data tidak pernah dikunci.</div>' +
      "</div></div>" +
    "</div>" +
    '<div class="card"><div class="card-head"><h3>Matriks fitur</h3></div><div class="table-wrap">' + featureMatrixHTML() + "</div></div>"
  );
}

function featureMatrixHTML() {
  const rows = [
    ["Kasir, struk, faktur", true, true],
    ["Produk & 4 tingkat harga", true, true],
    ["Stok & opname", true, true],
    ["Pelanggan, lembaga & RPQ", true, true],
    ["Pengeluaran", "maks 20 entri", "tanpa batas"],
    ["Laporan", "bulan berjalan", "semua periode"],
    ["Ekspor / impor data", false, true],
    ["Buku kas & tutup periode", false, true],
    ["Rekap fee RPQ", false, true],
    ["Jejak audit", false, "90 hari"],
    ["Pengguna", "2", "6"],
    ["Rekening bank", "2", "tanpa batas"],
    ["Logo & identitas cabang", true, true],
    ["Tanpa tulisan Powered by", false, true],
  ];
  const cell = (v) => v === true ? '<span class="badge badge-lunas">' + icon("check", 12) + "</span>"
    : v === false ? '<span class="small muted">—</span>' : '<span class="small">' + esc(v) + "</span>";
  return (
    '<table class="table"><thead><tr><th>Fitur</th><th class="center">Basic</th><th class="center">Lengkap</th></tr></thead><tbody>' +
      rows.map((r) => "<tr><td>" + esc(r[0]) + "</td><td class=\"center\">" + cell(r[1]) + "</td><td class=\"center\">" + cell(r[2]) + "</td></tr>").join("") +
    "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   JEJAK PLATFORM
------------------------------------------------------------ */
function viewAuditPlatform() {
  return (
    '<div class="page-head"><div><h1 class="page-title">Jejak platform</h1>' +
      '<p class="page-sub">Pendaftaran, pembayaran, perubahan paket & status lintas tenant</p></div></div>' +
    '<div class="card"><div class="card-body" style="padding-top:4px;padding-bottom:4px">' +
      PLATFORM_EVENTS.map(platformEventRow).join("") +
    "</div></div>" +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("shield", 16) +
      " Log ini hanya terlihat oleh Superadmin. Jejak audit per tenant tetap ada di menu Jejak audit milik tenant masing-masing." +
    "</div>"
  );
}

/* ------------------------------------------------------------
   DIALOG: KELOLA TENANT
------------------------------------------------------------ */
function openTenantDialog(slug) {
  const t = findTenant(slug);
  if (!t) return;
  const p = planOfTenant(t);
  const mrr = tenantMrr(t);
  const planBtn = (k) =>
    '<button class="' + (t.plan === k ? "active" : "") + '" data-action="tenant-plan" data-tenant="' + esc(t.slug) + '" data-plan="' + k + '">' + esc(PLANS[k].name) + "</button>";
  const statusBtn = (k) =>
    '<button class="' + (t.status === k ? "active" : "") + '" data-action="tenant-status" data-tenant="' + esc(t.slug) + '" data-status="' + k + '">' + esc(TENANT_STATUS[k].label) + "</button>";

  openDialog(
    dialogShell(
      esc(t.name),
      esc(t.city) + " · terdaftar " + fmt.date(t.joined),
      '<div class="stat-strip mb-16">' +
        '<div class="ss-item"><div class="ss-l">Paket</div><div class="ss-v">' + esc(p ? p.name : t.plan) + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Status</div><div class="ss-v">' + tenantStatusBadge(t.status) + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Pengguna</div><div class="ss-v">' + t.users + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Produk</div><div class="ss-v">' + t.products + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">MRR</div><div class="ss-v num">' + (mrr ? fmt.rp(mrr) : "—") + "</div></div>" +
      "</div>" +
      '<div class="kv"><span class="k">Masa aktif sampai</span><span class="v">' + fmt.date(t.periodEnd) + "</span></div>" +
      '<div class="kv"><span class="k">Pemilik</span><span class="v">' + esc(t.owner) + " · " + esc(t.phone) + "</span></div>" +
      (t.note ? '<div class="info-note" style="margin:12px 0">' + icon("info", 16) + " " + esc(t.note) + "</div>" : "") +
      '<div class="field mt-16"><span class="field-label">Paket langganan</span>' +
        '<div class="segmented">' + planBtn("basic") + planBtn("lengkap") + "</div></div>" +
      '<div class="field mt-16"><span class="field-label">Status</span>' +
        '<div class="segmented">' + ["active", "trial", "grace", "read_only", "suspended"].map(statusBtn).join("") + "</div></div>" +
      '<div class="row-between mt-16" style="border:1px solid var(--line);border-radius:var(--radius-md);padding:12px 14px">' +
        '<div><div class="strong">Modul Pembagian Saham</div>' +
          '<div class="small muted">Add-on ' + fmt.rp(ADDON_EQUITY_PRICE) + "/bln · memunculkan peran Pemilik Saham.</div></div>" +
        '<button class="btn ' + (t.modules && t.modules.equity_sharing ? "btn-secondary" : "btn-primary") + ' btn-sm" data-action="tenant-module" data-tenant="' + esc(t.slug) + '">' +
          icon(t.modules && t.modules.equity_sharing ? "check" : "plus", 16) + " " + (t.modules && t.modules.equity_sharing ? "Aktif" : "Aktifkan") + "</button>" +
      "</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button><div class="spacer"></div>' +
        '<button class="btn btn-primary" data-action="tenant-impersonate" data-tenant="' + esc(t.slug) + '">' + icon("eye", 18) + "Masuk sebagai tenant</button>"
    )
  );
}

function openNewTenantDialog() {
  openDialog(
    dialogShell(
      "Tambah tenant",
      "Buat toko/cabang baru dengan masa trial 14 hari.",
      '<div class="field"><label class="field-label" for="tnName">Nama toko</label>' +
        '<input class="input" id="tnName" placeholder="mis. Toko Kitab Al-Hikmah" autocomplete="off" /></div>' +
      '<div class="form-grid-2 mt-16">' +
        '<div class="field"><label class="field-label" for="tnCity">Kota</label>' +
          '<input class="input" id="tnCity" placeholder="mis. Sidoarjo" autocomplete="off" /></div>' +
        '<div class="field"><label class="field-label" for="tnOwner">Pemilik / penanggung jawab</label>' +
          '<input class="input" id="tnOwner" placeholder="Nama pemilik" autocomplete="off" /></div>' +
      "</div>" +
      '<div class="field mt-16"><label class="field-label" for="tnPlan">Paket awal</label>' +
        '<select class="select" id="tnPlan">' +
          '<option value="basic">Basic · Rp49.000/bln</option>' +
          '<option value="lengkap">Lengkap · Rp99.000/bln</option>' +
        "</select></div>" +
      '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) + " Tenant baru otomatis berstatus trial 14 hari; kartu tidak diperlukan." +
      "</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button><div class="spacer"></div>' +
        '<button class="btn btn-primary" data-action="tenant-create">' + icon("plus", 18) + "Buat tenant</button>"
    )
  );
}

function createTenantFromDialog() {
  const name = (($("#tnName") || {}).value || "").trim();
  const city = (($("#tnCity") || {}).value || "").trim();
  const owner = (($("#tnOwner") || {}).value || "").trim();
  const plan = (($("#tnPlan") || {}).value || "basic");
  if (name.length < 3) {
    toast("Nama toko terlalu pendek", "Isi minimal 3 karakter.", "error");
    return;
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (findTenant(slug)) {
    toast("Slug sudah dipakai", "Gunakan nama lain agar alamat tenant unik.", "error");
    return;
  }
  const end = new Date("2026-12-15");
  end.setDate(end.getDate() + 14);
  TENANTS.push({
    slug: slug,
    name: name,
    city: city || "—",
    owner: owner || "—",
    phone: "—",
    plan: plan,
    status: "trial",
    joined: "2026-12-15",
    periodEnd: end.toISOString().slice(0, 10),
    users: 1,
    products: 0,
    modules: { equity_sharing: false },
    lastActive: "2026-12-15",
    note: "Dibuat dari panel superadmin (demo).",
  });
  PLATFORM_EVENTS.unshift({
    at: "2026-12-15T09:00:00",
    kind: "signup",
    title: "Tenant baru dibuat",
    sub: name + " · " + (city || "—") + " · trial 14 hari",
  });
  closeDialog();
  render();
  toast("Tenant dibuat", name + " berstatus trial sampai " + fmt.date(end.toISOString().slice(0, 10)) + ".", "success");
}

/* ------------------------------------------------------------
   MASUK SEBAGAI TENANT (impersonasi demo)
------------------------------------------------------------ */
function enterTenantAsAdmin(slug) {
  const t = findTenant(slug);
  if (!t) return;
  TENANT.name = t.name;
  TENANT.slug = t.slug;
  TENANT.city = t.city;
  TENANT.plan = t.plan;
  TENANT.status = t.status;
  TENANT.trialDaysLeft = t.status === "trial" ? 14 : 0;
  TENANT.modules = Object.assign({ equity_sharing: false }, t.modules);
  S.impersonating = slug;
  closeDialog();
  loginAs("admin");
  toast("Masuk sebagai " + t.name, "Anda melihat aplikasi dari sisi tenant. Kembali lewat banner di atas.", "info");
}

/* ------------------------------------------------------------
   BANNER IMPERSONASI
------------------------------------------------------------ */
function impersonationBanner() {
  if (!S.impersonating) return "";
  const t = findTenant(S.impersonating);
  return (
    '<div class="plan-banner" style="border-color:#c7d2fe;background:#eef2ff">' +
      '<span class="pb-ico" style="color:#4338ca">' + icon("eye", 18) + "</span>" +
      '<div class="pb-main"><div class="pb-title">Mode superadmin: melihat sebagai ' + esc(t ? t.name : S.impersonating) + "</div>" +
        '<div class="pb-sub">Semua aksi di sini hanya mengubah data demo di tab ini.</div></div>' +
      '<button class="btn btn-secondary btn-sm" data-action="back-to-platform">' + icon("arrowRight", 16) + "Kembali ke platform</button>" +
    "</div>"
  );
}
