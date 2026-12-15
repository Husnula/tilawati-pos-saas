/* ============================================================
   Tilawati Store — views-keuangan.js
   Pengeluaran, buku kas, keuntungan & pembagian saham
   ============================================================ */
"use strict";

/* ------------------------------------------------------------
   PENGELUARAN
------------------------------------------------------------ */
function viewPengeluaran() {
  const canEdit = S.user.role === "admin";
  if (!S.expensePeriod) S.expensePeriod = "2026-12";
  if (!S.expenseCat) S.expenseCat = "Semua";
  if (!S.expenseStatus) S.expenseStatus = "Semua";
  const period = S.expensePeriod;
  const list = expenseList();
  const posted = EXPENSES.filter((e) => e.status === "posted" && inPeriod(e.date, period));
  const total = sum(posted, "amount");
  const capLeft = currentPlan().maxExpenses === Infinity
    ? 0
    : EXPENSES.filter((e) => inPeriod(e.date, period)).length;
  return (
    '<div class="page-head"><div><h1 class="page-title">Pengeluaran</h1>' +
      '<p class="page-sub">Mencatat biaya operasional yang mengurangi laba bersih periode</p></div>' +
      '<div class="page-actions">' +
        '<select class="select" id="expensePeriod" style="max-width:150px">' +
          [["2026-12", "Des 2026"], ["2026-11", "Nov 2026"], ["2026-Q4", "2026-Q4"]].map(([v, l]) =>
            '<option value="' + v + '"' + (period === v ? " selected" : "") + ">" + l + "</option>").join("") +
        "</select>" +
        '<button class="btn btn-secondary" data-action="export-expense">' + icon(planAllowsFeature("export") ? "download" : "lock", 18) + "Ekspor</button>" +
        (canEdit ? '<button class="btn btn-primary" data-action="new-expense">' + icon("plus", 18) + "Catat pengeluaran</button>" : "") +
      "</div></div>" +
    limitedExpenseBanner(capLeft) +
    '<div class="metric-grid mb-16">' +
      metricCard("Total posted", fmt.rp(total), posted.length + " transaksi", "wallet") +
      metricCard("Terbesar", fmt.rp(posted.length ? Math.max.apply(null, posted.map((e) => e.amount)) : 0), largestCat(posted), "chart") +
      metricCard("Draft", String(EXPENSES.filter((e) => e.status === "draft").length), "belum memengaruhi laba", "receipt") +
      metricCard("Periode", period === "2026-Q4" ? "Q4 2026" : period === "2026-12" ? "Desember 2026" : "November 2026", PERIOD.status === "closed" ? "periode ditutup" : "periode terbuka", "calendar") +
    "</div>" +
    '<div class="filters">' +
      '<div class="search grow">' + icon("search", 16) +
        '<input class="input" id="expenseSearch" placeholder="Cari keterangan atau kategori…" value="' + esc(S.expenseQ || "") + '" autocomplete="off" /></div>' +
      '<select class="select" id="expenseCatFilter" style="max-width:170px"><option>Semua</option>' +
        EXPENSE_CATS.map((c) => '<option' + (S.expenseCat === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") + "</select>" +
      '<select class="select" id="expenseStatusFilter" style="max-width:150px">' +
        ["Semua", "posted", "void"].map((s) => '<option value="' + s + '"' + (S.expenseStatus === s ? " selected" : "") + ">" + (s === "Semua" ? "Semua status" : s.toUpperCase()) + "</option>").join("") +
      "</select>" +
    "</div>" +
    '<div class="card"><div class="table-wrap" id="expenseTableWrap">' + expenseTableHTML(list, canEdit) + "</div></div>" +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
      " Tidak ada hapus permanen. Baris void tetap terlihat untuk jejak dan tidak dihitung dalam laba." +
    "</div>"
  );
}

function inPeriod(date, period) {
  if (period === "2026-Q4") return date >= "2026-10-01" && date <= "2026-12-31";
  return date.startsWith(period);
}

function expenseList() {
  const q = (S.expenseQ || "").toLowerCase().trim();
  return EXPENSES.filter((e) => inPeriod(e.date, S.expensePeriod || "2026-12"))
    .filter((e) => S.expenseCat === "Semua" || e.category === S.expenseCat)
    .filter((e) => S.expenseStatus === "Semua" || e.status === S.expenseStatus)
    .filter((e) => !q || e.desc.toLowerCase().includes(q) || e.category.toLowerCase().includes(q))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function largestCat(list) {
  const map = {};
  list.forEach((e) => { map[e.category] = (map[e.category] || 0) + e.amount; });
  const top = Object.keys(map).sort((a, b) => map[b] - map[a])[0];
  return top ? "kategori " + top : "belum ada data";
}

function expenseTableHTML(list, canEdit) {
  if (!list.length) {
    return '<div class="empty" style="padding:44px 20px"><div class="empty-ico">' + icon("receipt", 22) +
      "</div><h4>Tidak ada pengeluaran</h4><p>Ubah filter atau catat pengeluaran baru.</p></div>";
  }
  const rows = list.map((e) =>
    "<tr" + (e.status === "void" ? ' style="opacity:.55"' : "") + ">" +
      '<td class="cell-primary">' + fmt.date(e.date) + "</td>" +
      '<td data-label="Kategori"><span class="badge badge-neutral">' + esc(e.category) + "</span></td>" +
      '<td data-label="Keterangan">' + esc(e.desc) +
        (e.status === "void" && e.voidReason ? '<span class="cell-sub" style="color:var(--danger)">void: ' + esc(e.voidReason) + "</span>" : "") +
        '<span class="cell-sub">' + esc(e.method) + " · oleh " + esc(e.by) + "</span></td>" +
      '<td data-label="Nominal" class="num strong">' + fmt.rp(e.amount) + "</td>" +
      '<td data-label="Status"><span class="badge ' + (e.status === "void" ? "badge-void" : "badge-posted") + '">' +
        (e.status === "void" ? "VOID" : "DIPOST") + "</span></td>" +
      '<td class="cell-actions">' + (canEdit && e.status === "posted"
        ? '<div class="row-actions"><button class="btn btn-ghost btn-sm" data-action="void-expense" data-id="' + e.id + '" title="Batalkan">' + icon("xCircle", 16) + "</button></div>"
        : "") + "</td>" +
    "</tr>"
  ).join("");
  const posted = list.filter((e) => e.status === "posted");
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th class=\"num\">Nominal</th><th>Status</th><th></th>" +
      "</tr></thead><tbody>" + rows + "</tbody>" +
      '<tfoot><tr><td colspan="3">Total posted</td><td class="num" data-label="Nominal">' + fmt.rp(sum(posted, "amount")) + '</td><td colspan="2"></td></tr></tfoot></table>' +
      '<div class="small muted" style="padding:12px 16px;border-top:1px solid var(--line)">Menampilkan ' + list.length + " baris</div>"
  );
}

function openExpenseForm() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Catat pengeluaran",
      "Pengeluaran ini mengurangi laba bersih " + (S.expensePeriod === "2026-Q4" ? "2026-Q4" : "Desember 2026") + ".",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Tanggal <span class="req">*</span></label>' +
          '<input class="input" id="exDate" value="' + TODAY + '" /></div>' +
        '<div class="field"><label class="field-label">Kategori <span class="req">*</span></label>' +
          '<select class="select" id="exCat">' + EXPENSE_CATS.map((c) => "<option>" + esc(c) + "</option>").join("") + "</select></div>" +
      "</div>" +
      '<div class="field"><label class="field-label">Keterangan <span class="req">*</span></label>' +
        '<input class="input" id="exDesc" placeholder="Contoh: Gaji kasir Desember" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Nominal <span class="req">*</span></label>' +
          '<div class="input-money"><span class="prefix">Rp</span><input class="input" id="exAmount" inputmode="numeric" placeholder="0" /></div></div>' +
        '<div class="field"><label class="field-label">Metode <span class="req">*</span></label>' +
          '<select class="select" id="exMethod"><option>Tunai</option><option>BRI</option><option>BSI</option><option>Mandiri</option></select></div>' +
      "</div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Bukti</label>' +
        '<div class="card-pad" style="border:1.5px dashed var(--line-strong);border-radius:var(--radius-md);text-align:center;color:var(--muted);font-size:13px">' +
          icon("download", 16) + " Unggah bukti (opsional)</div></div>" +
      '<div class="warn-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
        " Setelah diposting, pengeluaran hanya dapat dibatalkan (void), tidak dihapus.</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="post-expense">' + icon("check", 18) + "Posting</button>"
    )
  );
}

function postExpense() {
  if (S.user.role !== "admin") return;
  const desc = (($("#exDesc") || {}).value || "").trim();
  const amount = Number(String((($("#exAmount") || {}).value || "")).replace(/[^\d]/g, ""));
  if (!desc) {
    toast("Keterangan wajib diisi", "Tuliskan keterangan pengeluaran.", "warn");
    return;
  }
  if (!amount) {
    toast("Nominal belum diisi", "Masukkan nominal lebih dari nol.", "warn");
    return;
  }
  const e = {
    id: "e" + Date.now(),
    date: (($("#exDate") || {}).value || "").trim() || TODAY,
    category: ($("#exCat") || {}).value || "Lain-lain",
    desc,
    amount,
    method: ($("#exMethod") || {}).value || "Tunai",
    status: "posted",
    by: "Bagus",
  };
  EXPENSES.unshift(e);
  PERIOD.expenses += amount;
  PERIOD.net = PERIOD.gross - PERIOD.expenses;
  logAudit("Bagus", "expense.posted", "memposting pengeluaran " + e.desc);
  closeDialog();
  render();
  toast("Pengeluaran diposting", e.category + " · " + fmt.rp(amount), "success");
}

function openVoidExpense(id) {
  const e = EXPENSES.find((x) => x.id === id);
  if (!e || S.user.role !== "admin" || e.status !== "posted") return;
  openDialog(
    dialogShell(
      "Batalkan pengeluaran?",
      esc(e.desc) + " · " + fmt.rp(e.amount),
      "<div class=\"danger-note\">" + icon("warning", 16) + " Baris akan ditandai VOID dan dikeluarkan dari laba serta buku kas. Data tetap tersimpan.</div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label" for="exVoidReason">Alasan</label>' +
        '<select class="select" id="exVoidReason">' +
          "<option>Salah input nominal</option><option>Duplikat</option><option>Batal bayar</option><option>Lainnya</option>" +
        "</select></div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Kembali</button>' +
        '<button class="btn btn-danger" data-action="confirm-void-expense" data-id="' + e.id + '">' + icon("xCircle", 18) + "Batalkan</button>",
      { cls: "confirm" }
    )
  );
}

function confirmVoidExpense(id) {
  const e = EXPENSES.find((x) => x.id === id);
  if (!e || S.user.role !== "admin") return;
  e.status = "void";
  e.voidReason = ($("#exVoidReason") || {}).value || "Lainnya";
  PERIOD.expenses -= e.amount;
  PERIOD.net = PERIOD.gross - PERIOD.expenses;
  logAudit("Bagus", "expense.voided", "membatalkan pengeluaran " + e.desc + " — " + e.voidReason);
  closeDialog();
  render();
  toast("Pengeluaran dibatalkan", e.desc + " dikeluarkan dari laba.", "info");
}

/* ------------------------------------------------------------
   BUKU KAS
------------------------------------------------------------ */
const OPENING_DEC = { Tunai: 2140000, BRI: 8720000, BSI: 3500000, Mandiri: 1100000 };
const OPENING_NOV = { Tunai: 1200000, BRI: 4400000, BSI: 1800000, Mandiri: 700000 };
const BANK_NO = { BRI: "0123-01-000000-30-1", BSI: "7000000000", Mandiri: "1400000000000", Tunai: "Kas konter" };

function kasEntries(period) {
  const rows = [];
  invoicesIn(period).forEach((i) => {
    rows.push({
      date: i.date, desc: "Penjualan " + i.number + " · " + byCustomer(i.customerId).name,
      method: i.method === "tunai" ? "Tunai" : (i.account || "Transfer"),
      in: i.total, out: 0, ref: i.number,
    });
  });
  EXPENSES.filter((e) => e.status === "posted" && inPeriod(e.date, period)).forEach((e) => {
    rows.push({ date: e.date, desc: e.desc, method: e.method, in: 0, out: e.amount, ref: e.category });
  });
  return rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function viewBukukas() {
  if (!S.kasPeriod) S.kasPeriod = "2026-12";
  const period = S.kasPeriod;
  const openingBase = period === "2026-12" ? OPENING_DEC : OPENING_NOV;
  const opening = Object.assign({}, openingBase);
  const rows = kasEntries(period);
  const bal = Object.assign({}, opening);
  const ledger = rows.map((r) => {
    const m = r.method === "Transfer" ? "BRI" : r.method;
    if (!(m in bal)) bal[m] = 0;
    bal[m] += r.in - r.out;
    return { ...r, method: m, saldo: bal[m] };
  });
  const totalIn = sum(rows, "in");
  const totalOut = sum(rows, "out");
  const openingTotal = sum(Object.keys(opening).map((k) => ({ v: opening[k] })), "v");
  const cards = ["Tunai", "BRI", "BSI", "Mandiri"].map((m) =>
    '<div class="bank-card"><span class="bc-ico">' + icon(m === "Tunai" ? "coins" : "bank", 18) + "</span>" +
      '<div style="min-width:0"><div class="bc-name">' + m + '</div><div class="bc-no mono">' + esc(BANK_NO[m]) + "</div></div>" +
      '<div class="bc-saldo right"><div class="strong num">' + fmt.rp(bal[m] || 0) + '</div><div class="small muted">saldo</div></div></div>'
  ).join("");
  const body = ledger.map((r) =>
    "<tr>" +
      '<td class="cell-primary">' + fmt.date(r.date) + "</td>" +
      '<td data-label="Keterangan">' + esc(r.desc) + '<span class="cell-sub">' + esc(r.ref) + "</span></td>" +
      '<td data-label="Metode"><span class="badge badge-neutral">' + esc(r.method) + "</span></td>" +
      '<td data-label="Masuk" class="num" style="color:var(--primary-strong)">' + (r.in ? fmt.rp(r.in) : "—") + "</td>" +
      '<td data-label="Keluar" class="num" style="color:var(--danger)">' + (r.out ? "−" + fmt.rp(r.out) : "—") + "</td>" +
      '<td data-label="Saldo" class="num strong">' + fmt.rp(r.saldo) + "</td>" +
    "</tr>"
  ).join("") || '<tr><td colspan="6" class="muted">Belum ada mutasi kas pada periode ini.</td></tr>';
  return (
    '<div class="page-head"><div><h1 class="page-title">Buku kas</h1>' +
      '<p class="page-sub">Satu baris per kejadian kas · pemasukan nota otomatis, pengeluaran dari W-17</p></div>' +
      '<div class="page-actions">' +
        '<select class="select" id="kasPeriod" style="max-width:170px">' +
          [["2026-12", "Des 2026"], ["2026-11", "Nov 2026"], ["2026-Q4", "Okt – Des 2026"]].map(([v, l]) =>
            '<option value="' + v + '"' + (period === v ? " selected" : "") + ">" + l + "</option>").join("") +
        "</select>" +
        '<button class="btn btn-secondary" data-action="export-kas">' + icon("download", 18) + "Ekspor</button>" +
      "</div></div>" +
    '<div class="grid-4 mb-16">' + cards + "</div>" +
    '<div class="metric-grid mb-16">' +
      metricCard("Saldo awal", fmt.rp(openingTotal), period === "2026-12" ? "1 Des 2026" : reportPeriodLabel(period), "calendar") +
      metricCard("Kas masuk", fmt.rp(totalIn), rows.filter((r) => r.in).length + " kejadian", "arrowRight") +
      metricCard("Kas keluar", fmt.rp(totalOut), rows.filter((r) => r.out).length + " kejadian", "receipt") +
      metricCard("Saldo akhir", fmt.rp(openingTotal + totalIn - totalOut), "semua metode", "wallet") +
    "</div>" +
    '<div class="card"><div class="card-head"><h3>Mutasi kas</h3><span class="badge badge-neutral">' + rows.length + " baris</span></div>" +
      '<div class="table-wrap"><table class="table stack-table"><thead><tr>' +
        "<th>Tanggal</th><th>Keterangan</th><th>Metode</th><th class=\"num\">Masuk</th><th class=\"num\">Keluar</th><th class=\"num\">Saldo</th>" +
        "</tr></thead><tbody>" + body + "</tbody>" +
        '<tfoot><tr><td colspan="3">Ringkasan</td><td class="num" data-label="Masuk">' + fmt.rp(totalIn) + '</td><td class="num" data-label="Keluar">−' + fmt.rp(totalOut) + '</td><td class="num" data-label="Saldo akhir">' + fmt.rp(openingTotal + totalIn - totalOut) + "</td></tr></tfoot></table></div>" +
      '<div class="small muted" style="padding:12px 16px;border-top:1px solid var(--line)">Nota batal tidak dihitung. Retur mengurangi pemasukan sesuai nilai.</div>' +
    "</div>"
  );
}

/* ------------------------------------------------------------
   KEUNTUNGAN & PEMBAGIAN SAHAM
------------------------------------------------------------ */
function viewKeuntungan() {
  const canEdit = S.user.role === "admin";
  const p = PERIOD;
  const withShares = moduleOn("equity_sharing");
  const margin = p.revenue ? (p.gross / p.revenue) * 100 : 0;
  const rows = p.distributions.map((s, idx) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(s.name) + (idx === 1 ? ' <span class="badge badge-neutral">Admin</span>' : "") + "</td>" +
      '<td data-label="Lembar" class="num">' + s.shares + "</td>" +
      '<td data-label="Porsi" class="num">' + fmt.pct((s.shares / TOTAL_SHARES) * 100, 3) + "</td>" +
      '<td data-label="Hak" class="num strong">' + fmt.rp(s.amount) + "</td>" +
      '<td data-label="Status"><span class="badge ' + (s.status === "dibayar" ? "badge-dibayar" : "badge-dihitung") + '">' + s.status.toUpperCase() + "</span>" +
        (s.status === "dibayar" ? '<span class="cell-sub">' + esc(s.method || "Transfer") + " · " + fmt.date(s.paidAt) + "</span>" : "") + "</td>" +
    "</tr>"
  ).join("");
  const bagus = p.distributions.find((s) => s.name === "Bagus AR");
  return (
    '<div class="page-head"><div><h1 class="page-title">' + (withShares ? "Keuntungan & pembagian" : "Laba bersih periode") + "</h1>" +
      '<p class="page-sub">Periode ' + p.code + " · " + p.label + (withShares ? "" : " · tanpa pembagian saham") + "</p></div>" +
      '<div class="page-actions">' +
        '<span class="badge ' + (p.status === "closed" ? "badge-closed" : "badge-dihitung") + '">' + icon("pie", 12) + p.status.toUpperCase() + "</span>" +
        '<button class="btn btn-secondary" data-action="print-profit">' + icon("print", 18) + "Cetak</button>" +
      "</div></div>" +
    '<div class="dash-grid">' +
      '<div class="stack">' +
        '<div class="profit-summary">' +
          '<div class="profit-hero"><div><div class="small muted">Laba bersih ' + p.code + '</div>' +
            '<div class="ph-value">' + fmt.rp(p.net) + '</div><div class="small muted mt-4">' + (withShares ? "dibagi 100% menurut lembar saham" : "setelah semua pengeluaran posted") + "</div></div>" +
            '<span class="badge badge-neutral">' + fmt.pct(margin) + " margin kotor</span></div>" +
          '<div class="profit-line"><span class="lbl">Omzet penjualan neto</span><span class="val">' + fmt.rp(p.revenue) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">− HPP</span><span class="val">−' + fmt.rp(p.cogs) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">= Laba kotor</span><span class="val">' + fmt.rp(p.gross) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">− Pengeluaran posted</span><span class="val">−' + fmt.rp(p.expenses) + "</span></div>" +
          '<div class="profit-line total"><span class="lbl">' + (withShares ? "= Laba bersih (dibagi 100%)" : "= Laba bersih") + '</span><span class="val">' + fmt.rp(p.net) + "</span></div>" +
        "</div>" +
        (withShares
          ? '<div class="card"><div class="card-head"><div><h3>Tabel pemilik saham (terbuka)</h3>' +
              '<div class="small muted mt-4">' + SHAREHOLDERS.length + " pemilik · " + TOTAL_SHARES + " lembar · penyeimbang pembulatan menjaga total tepat.</div></div>" +
              '<button class="btn btn-ghost btn-sm" data-action="print-profit">' + icon("print", 16) + "Cetak</button></div>" +
              '<div class="table-wrap"><table class="table stack-table"><thead><tr><th>Nama</th><th class="num">Lembar</th><th class="num">Porsi</th><th class="num">Hak</th><th>Status</th></tr></thead>' +
                "<tbody>" + rows + "</tbody>" +
                '<tfoot><tr><td>Total</td><td class="num" data-label="Lembar">' + TOTAL_SHARES + '</td><td class="num" data-label="Porsi">100,0%</td><td class="num" data-label="Hak">' + fmt.rp(sum(p.distributions, "amount")) + "</td><td></td></tr></tfoot></table></div>" +
            "</div>"
          : '<div class="card"><div class="card-head"><h3>Pembagian ke pemilik</h3></div><div class="card-body">' +
              '<div class="row-between"><div><div class="card-title">Modul Pembagian Saham</div>' +
                '<div class="small muted mt-4">Hitung hak tiap pemilik dari lembar saham, per triwulan.</div></div>' +
                '<button class="btn btn-secondary btn-sm" data-action="upgrade-feature" data-feature="equity">' + icon("lock", 16) + "Modul khusus</button></div>" +
              '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
                " Modul ini tidak termasuk paket Basic maupun Lengkap. Laba bersih di atas tetap bisa Anda cetak & ekspor." +
              "</div></div></div>") +
      "</div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>' + (withShares ? "Status pembayaran" : "Ringkasan periode") + "</h3></div><div class=\"card-body\">" +
          '<div class="kv"><span class="k">Periode</span><span class="v">' + p.code + " · " + p.label + "</span></div>" +
          '<div class="kv"><span class="k">Laba bersih</span><span class="v strong">' + fmt.rp(p.net) + "</span></div>" +
          (withShares
            ? '<div class="kv"><span class="k">Sudah dibayar</span><span class="v">' + fmt.rp(sum(p.distributions.filter((s) => s.status === "dibayar"), "amount")) + "</span></div>" +
              '<div class="kv"><span class="k">Belum dibayar</span><span class="v">' + fmt.rp(sum(p.distributions.filter((s) => s.status !== "dibayar"), "amount")) + "</span></div>"
            : '<div class="kv"><span class="k">Omzet</span><span class="v">' + fmt.rp(p.revenue) + "</span></div>" +
              '<div class="kv"><span class="k">Laba kotor</span><span class="v">' + fmt.rp(p.gross) + "</span></div>" +
              '<div class="kv"><span class="k">Pengeluaran</span><span class="v">' + fmt.rp(p.expenses) + "</span></div>") +
          (canEdit && withShares
            ? '<div class="stack-sm mt-16">' +
                '<button class="btn btn-primary btn-block" data-action="pay-distribution"' + (p.status === "closed" ? " disabled" : "") + ">" + icon("coins", 18) + "Tandai terpilih dibayar</button>" +
                '<button class="btn btn-secondary btn-block" data-action="close-period"' + (p.status === "closed" ? " disabled" : "") + ">" + icon("lock", 18) + (p.status === "closed" ? "Periode sudah ditutup" : "Tutup periode " + p.code) + "</button>" +
              "</div>"
            : canEdit && !withShares
              ? '<div class="stack-sm mt-16"><button class="btn btn-secondary btn-block" data-action="print-profit">' + icon("print", 18) + "Cetak laporan laba</button></div>"
              : '<div class="info-note mt-16" style="margin-bottom:0">' + icon("eye", 16) + " Mode baca-saja untuk peran Anda.</div>") +
        "</div></div>" +
        (bagus && withShares
          ? '<div class="card"><div class="card-head"><h3>Hak Admin</h3><span class="badge badge-neutral">peran ganda</span></div><div class="card-body">' +
              '<div class="owner-card"><span class="oc-avatar">BA</span><div class="oc-main"><div class="oc-name">Bagus AR</div>' +
                '<div class="oc-sub">10 lembar · 31,25% · juga Admin Toko</div></div>' +
                '<div class="oc-hak"><div class="v">' + fmt.rp(bagus.amount) + '</div><div class="small muted">' + bagus.status + "</div></div></div>" +
              '<div class="small muted mt-8">Hak pemilik dihitung dari lembar saham, terpisah dari gaji Admin.</div>' +
            "</div></div>"
          : "") +
        (withShares
          ? '<div class="card"><div class="card-body"><div class="card-title">Aturan pembagian</div>' +
              '<div class="small muted mt-4">2 pemilik × 10 lembar (31,25%) dan 4 pemilik × 3 lembar (9,375%). Total 32 lembar = 100%.</div>' +
              '<div class="profit-line mt-8"><span class="lbl">10 lembar</span><span class="val">' + fmt.rp((p.net * 10) / 32) + "</span></div>" +
              '<div class="profit-line"><span class="lbl">3 lembar</span><span class="val">' + fmt.rp((p.net * 3) / 32) + "</span></div>" +
              '<div class="profit-line"><span class="lbl">Σ hak</span><span class="val">' + fmt.rp(sum(p.distributions, "amount")) + "</span></div>" +
              '<div class="warn-note mt-8" style="margin-bottom:0">' + icon("info", 14) + " Jika laba negatif, semua hak Rp0 dan status RUGI; modal saham tidak terpengaruh.</div>" +
            "</div></div>"
          : "") +
      "</div>" +
    "</div>"
  );
}

function openPayDistribution() {
  if (S.user.role !== "admin") return;
  const unpaid = PERIOD.distributions.filter((s) => s.status !== "dibayar");
  if (!unpaid.length) {
    toast("Semua sudah dibayar", "Tidak ada hak yang perlu ditandai.", "info");
    return;
  }
  const rows = unpaid.map((s) =>
    '<label class="owner-card" style="margin-bottom:8px;cursor:pointer">' +
      '<input type="checkbox" checked data-pay-id="' + s.id + '" />' +
      '<span class="oc-avatar">' + esc(s.name.slice(0, 2).toUpperCase()) + "</span>" +
      '<span class="oc-main"><span class="oc-name">' + esc(s.name) + '</span><span class="oc-sub">' + s.shares + " lembar · " + fmt.pct((s.shares / TOTAL_SHARES) * 100, 3) + "</span></span>" +
      '<span class="oc-hak"><span class="v">' + fmt.rp(s.amount) + "</span></span>" +
    "</label>"
  ).join("");
  openDialog(
    dialogShell(
      "Tandai pembagian dibayar",
      "Periode " + PERIOD.code + " · tindakan ini diaudit.",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Tanggal bayar</label><input class="input" id="payDate" value="' + TODAY + '" /></div>' +
        '<div class="field"><label class="field-label">Metode</label><select class="select" id="payMethod"><option>Transfer BRI</option><option>Transfer BSI</option><option>Transfer Mandiri</option><option>Tunai</option></select></div>' +
      "</div>" +
      '<div class="field"><label class="field-label">Pemilik</label>' + rows + "</div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Catatan</label><input class="input" id="payNote" placeholder="Opsional" /></div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="confirm-pay-distribution">' + icon("check", 18) + "Tandai dibayar</button>"
    )
  );
}

function confirmPayDistribution() {
  if (S.user.role !== "admin") return;
  const date = (($("#payDate") || {}).value || "").trim() || TODAY;
  const method = ($("#payMethod") || {}).value || "Transfer BRI";
  let n = 0;
  $$('[data-pay-id]').forEach((el) => {
    if (!el.checked) return;
    const s = PERIOD.distributions.find((x) => x.id === el.getAttribute("data-pay-id"));
    if (!s) return;
    s.status = "dibayar";
    s.paidAt = date;
    s.method = method;
    n++;
  });
  if (!n) {
    toast("Belum ada yang dipilih", "Centang minimal satu pemilik.", "warn");
    return;
  }
  logAudit("Bagus", "distribution.paid", "menandai " + n + " pembagian " + PERIOD.code + " dibayar via " + method);
  closeDialog();
  render();
  toast("Pembagian ditandai dibayar", n + " pemilik · " + method + " · " + fmt.date(date), "success");
}

function openClosePeriod() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Tutup periode " + PERIOD.code + "?",
      PERIOD.label + " · laba bersih " + fmt.rp(PERIOD.net),
      '<div class="warn-note">' + icon("warning", 16) +
        " Setelah ditutup, periode tidak dapat diubah dan tombol pembayaran dinonaktifkan. Pastikan semua pengeluaran sudah diposting.</div>" +
      '<div class="kv"><span class="k">Omzet</span><span class="v">' + fmt.rp(PERIOD.revenue) + "</span></div>" +
      '<div class="kv"><span class="k">HPP</span><span class="v">−' + fmt.rp(PERIOD.cogs) + "</span></div>" +
      '<div class="kv"><span class="k">Pengeluaran</span><span class="v">−' + fmt.rp(PERIOD.expenses) + "</span></div>" +
      '<div class="kv"><span class="k">Laba bersih</span><span class="v strong">' + fmt.rp(PERIOD.net) + "</span></div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="confirm-close-period">' + icon("lock", 18) + "Tutup periode</button>",
      { cls: "confirm" }
    )
  );
}

function confirmClosePeriod() {
  if (S.user.role !== "admin") return;
  PERIOD.status = "closed";
  logAudit("Bagus", "period.closed", "menutup periode " + PERIOD.code);
  closeDialog();
  render();
  toast("Periode ditutup", PERIOD.code + " terkunci · " + fmt.rp(PERIOD.net) + " dibagi.", "success");
}

function printProfit() {
  const rows = PERIOD.distributions.map((s) =>
    "<tr><td>" + esc(s.name) + "</td><td style=\"text-align:right\">" + s.shares + "</td><td style=\"text-align:right\">" +
      fmt.pct((s.shares / TOTAL_SHARES) * 100, 3) + '</td><td style="text-align:right">' + fmt.rp(s.amount) + "</td><td>" + s.status + "</td></tr>"
  ).join("");
  $("#print-root").innerHTML =
    '<div class="invoice-doc" style="padding:24px">' +
      '<div class="inv-head"><div class="inv-brand"><img src="assets/logo.png" alt="" />' +
        '<div class="inv-org">' + esc(PROFILE.name.toUpperCase()) + "<small>" + esc(PROFILE.city || TENANT.city) + " · Laporan pembagian laba</small></div></div>" +
        '<div class="inv-title"><strong>PEMBAGIAN LABA</strong><span class="inv-no">' + PERIOD.code + "</span></div></div>" +
      '<p>Periode ' + PERIOD.label + " · status " + PERIOD.status.toUpperCase() + "</p>" +
      "<p>Omzet " + fmt.rp(PERIOD.revenue) + " − HPP " + fmt.rp(PERIOD.cogs) + " − Pengeluaran " + fmt.rp(PERIOD.expenses) +
        " = <strong>Laba bersih " + fmt.rp(PERIOD.net) + "</strong>. Dibagi menurut " + TOTAL_SHARES + " lembar saham.</p>" +
      '<table class="table" style="min-width:0"><thead><tr><th>Pemilik</th><th style="text-align:right">Lembar</th><th style="text-align:right">Porsi</th><th style="text-align:right">Hak</th><th>Status</th></tr></thead><tbody>' +
        rows + "</tbody></table>" +
      '<div style="margin-top:16px">' + esc(PROFILE.city) + ", " + fmt.dateLong(TODAY) + '<div class="inv-sign"><div>Admin Toko<div class="sig-space"></div>( ' + esc(USERS.admin.name) + " )</div><div>Pengawas<div class=\"sig-space\"></div>( " + esc(USERS.pengurus.name) + " )</div></div></div>" +
    "</div>";
  setTimeout(() => window.print(), 80);
}
