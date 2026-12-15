/* ============================================================
   Tilawati Store — views-pelanggan.js
   Master pelanggan, relasi RPQ, rekap fee
   ============================================================ */
"use strict";

function invoicesOfCustomer(id) {
  return issuedInvoices().filter((i) => i.customerId === id);
}

function customerStats(c) {
  const inv = invoicesOfCustomer(c.id);
  return { count: inv.length, total: sum(inv, "total"), last: inv.map((i) => i.date).sort().pop() || null };
}

function viewPelanggan() {
  if (S.pelangganQuery == null) S.pelangganQuery = "";
  const canEdit = S.user.role === "admin";
  const tabs = [["umum", "Umum"], ["lembaga", "Lembaga"], ["rpq", "RPQ"]];
  const tab = S.pelangganTab || "lembaga";
  return (
    '<div class="page-head"><div><h1 class="page-title">Pelanggan & RPQ</h1>' +
      '<p class="page-sub">' + CUSTOMERS.length + " pelanggan · relasi kecamatan → RPQ menentukan fee otomatis</p></div>" +
      '<div class="page-actions">' +
        (canEdit ? '<button class="btn btn-primary" data-action="new-customer">' + icon("userPlus", 18) + "Tambah pelanggan</button>"
          : '<span class="chip" data-action="noop">' + icon("eye", 16) + "Baca-saja</span>") +
      "</div></div>" +
    '<div class="filters">' +
      '<div class="search grow">' + icon("search", 16) +
        '<input class="input" id="pelangganSearch" placeholder="Cari nama, instansi, telepon, kecamatan…" value="' + esc(S.pelangganQuery) + '" autocomplete="off" /></div>' +
      '<div class="segmented">' + tabs.map(([k, l]) =>
        '<button class="' + (tab === k ? "active" : "") + '" data-action="pelanggan-tab" data-tab="' + k + '">' + l + "</button>"
      ).join("") + "</div>" +
    "</div>" +
    '<div class="card mb-16"><div class="table-wrap" id="pelangganTableWrap">' + pelangganTableHTML(tab) + "</div></div>" +
    feeRecapHTML(canEdit, tab) +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
      " Fee RPQ dibuat hanya jika kecamatan lembaga punya RPQ aktif. Tarif default 5%, dapat diubah per RPQ tanpa berlaku surut." +
    "</div>"
  );
}

function pelangganTableHTML(tab) {
  const q = (S.pelangganQuery || "").toLowerCase().trim();
  const list = CUSTOMERS.filter((c) => c.type === tab)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.institution || "").toLowerCase().includes(q) ||
      (c.phone || "").includes(q) || (c.kecamatan || "").toLowerCase().includes(q));
  if (!list.length) {
    return '<div class="empty" style="padding:44px 20px"><div class="empty-ico">' + icon("users", 22) +
      "</div><h4>Belum ada pelanggan pada jenis ini</h4><p>Tambahkan pelanggan baru untuk memulai.</p></div>";
  }

  if (tab === "rpq") {
    return '<table class="table stack-table"><thead><tr>' +
      "<th>RPQ</th><th>Kecamatan</th><th>Kontak</th><th class=\"num\">Fee</th><th class=\"num\">Nota</th><th class=\"num\">Basis fee</th><th></th>" +
      "</tr></thead><tbody>" +
      list.map((c) => {
        const st = customerStats(c);
        const rpq = getRpq(c.kecamatan);
        return (
          "<tr>" +
            '<td class="cell-primary">' + esc(c.name) + '<span class="cell-sub mono">' + esc(c.phone) + "</span></td>" +
            '<td data-label="Kecamatan">' + esc(c.kecamatan) + "</td>" +
            '<td data-label="Kontak">' + esc(c.contact || rpq && rpq.contact || "—") + "</td>" +
            '<td data-label="Fee" class="num">' + (rpq ? rpq.feeRate + "%" : "—") + "</td>" +
            '<td data-label="Nota" class="num">' + st.count + "</td>" +
            '<td data-label="Basis fee" class="num">' + fmt.rp(st.total) + "</td>" +
            '<td class="cell-actions"><div class="row-actions">' +
              '<button class="btn btn-ghost btn-sm" data-action="open-customer" data-id="' + c.id + '" title="Detail">' + icon("eye", 16) + "</button>" +
            "</div></td>" +
          "</tr>"
        );
      }).join("") +
      "</tbody></table>";
  }

  const lembaga = tab === "lembaga";
  return '<table class="table stack-table"><thead><tr>' +
    "<th>Nama</th>" +
    (lembaga ? "<th>Kecamatan</th><th>RPQ</th>" : "<th>Telepon</th>") +
    "<th class=\"num\">Nota</th><th class=\"num\">Total belanja</th><th></th>" +
    "</tr></thead><tbody>" +
    list.map((c) => {
      const st = customerStats(c);
      const rpq = getRpq(c.kecamatan);
      return (
        "<tr>" +
          '<td class="cell-primary">' + esc(c.name) +
            (c.institution && c.institution !== c.name ? '<span class="cell-sub">' + esc(c.institution) + "</span>" : "") +
            (c.phone ? '<span class="cell-sub mono">' + esc(c.phone) + "</span>" : "") +
          "</td>" +
          (lembaga
            ? '<td data-label="Kecamatan">' + esc(c.kecamatan) + "</td>" +
              '<td data-label="RPQ">' + (rpq ? esc(rpq.name) : '<span class="faint">belum ada RPQ</span>') + "</td>"
            : '<td data-label="Telepon">' + (c.phone ? esc(c.phone) : "—") + "</td>") +
          '<td data-label="Nota" class="num">' + st.count + "</td>" +
          '<td data-label="Total belanja" class="num strong">' + fmt.rp(st.total) + "</td>" +
          '<td class="cell-actions"><div class="row-actions">' +
            '<button class="btn btn-ghost btn-sm" data-action="open-customer" data-id="' + c.id + '" title="Detail">' + icon("eye", 16) + "</button>" +
          "</div></td>" +
        "</tr>"
      );
    }).join("") +
    "</tbody></table>";
}

/* ------------------------------------------------------------
   REKAP FEE RPQ
------------------------------------------------------------ */
function feeRecap(month) {
  const rows = RPQS.map((r) => {
    const inv = deferredInvoices(month).filter((i) => {
      const c = byCustomer(i.customerId);
      return c.type === "lembaga" && c.kecamatan === r.kecamatan;
    });
    return {
      rpq: r,
      count: inv.length,
      basis: sum(inv, "subtotal"),
      fee: sum(inv, "fee"),
      settled: inv.length > 0 && inv.every((i) => i.feeSettled),
      invoices: inv,
    };
  });
  return { rows, total: sum(rows, "fee") };
}

function feeRecapHTML(canEdit, tab) {
  const rec = feeRecap("2026-12");
  const rows = rec.rows.map((row) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(row.rpq.name) +
        '<span class="cell-sub">' + esc(row.rpq.contact) + " · " + esc(row.rpq.phone) + "</span></td>" +
      '<td data-label="Nota" class="num">' + row.count + "</td>" +
      '<td data-label="Basis" class="num">' + fmt.rp(row.basis) + "</td>" +
      '<td data-label="Fee" class="num strong">' + fmt.rp(row.fee) + "</td>" +
      '<td data-label="Status">' +
        (row.count === 0
          ? '<span class="badge badge-neutral">belum ada nota</span>'
          : row.settled
            ? '<span class="badge badge-sudah"><span class="dotw"></span>Sudah 05/12</span>'
            : '<span class="badge badge-belum"><span class="dotw"></span>Belum diserahkan</span>') +
      "</td>" +
      '<td class="cell-actions">' + (canEdit && row.count && !row.settled
        ? '<button class="btn btn-secondary btn-sm" data-action="settle-fee" data-kec="' + esc(row.rpq.kecamatan) + '">Serahkan</button>'
        : "") + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="card">' +
      '<div class="card-head"><div><h3>Rekap fee RPQ — Desember 2026</h3>' +
        '<div class="small muted mt-4">Fee dibuat dari subtotal nota lembaga di kecamatan RPQ aktif.</div></div>' +
        '<button class="btn btn-secondary btn-sm" data-action="export-fee">' + icon("download", 16) + "Unduh rekap</button></div>" +
      '<div class="table-wrap"><table class="table stack-table"><thead><tr>' +
        "<th>Kecamatan / RPQ</th><th class=\"num\">Nota</th><th class=\"num\">Basis</th><th class=\"num\">Fee</th><th>Status</th><th></th>" +
        "</tr></thead><tbody>" + (rows || '<tr><td colspan="6" class="muted">Belum ada data.</td></tr>') + "</tbody></table></div>" +
      '<div class="row-between" style="padding:14px 16px;border-top:1px solid var(--line)">' +
        '<span class="strong">Total fee Desember</span><span class="strong num">' + fmt.rp(rec.total) + "</span>" +
      "</div>" +
      (tab === "umum"
        ? '<div class="small muted" style="padding:0 16px 14px">Fee hanya berlaku untuk nota lembaga, bukan pembeli umum.</div>'
        : "") +
    "</div>"
  );
}

function settleFee(kecamatan) {
  if (S.user.role !== "admin") return;
  const inv = deferredInvoices("2026-12").filter((i) => {
    const c = byCustomer(i.customerId);
    return c.type === "lembaga" && c.kecamatan === kecamatan && i.fee > 0;
  });
  inv.forEach((i) => { i.feeSettled = true; });
  logAudit("Bagus", "fee.settled", "menandai fee RPQ " + kecamatan + " sudah diserahkan");
  render();
  toast("Fee ditandai diserahkan", inv.length + " nota · " + fmt.rp(sum(inv, "fee")) + " untuk " + kecamatan + ".", "success");
}

/* ------------------------------------------------------------
   DETAIL PELANGGAN
------------------------------------------------------------ */
function openCustomer(id, edit) {
  const c = byCustomer(id);
  const canEdit = S.user.role === "admin";
  const st = customerStats(c);
  const rpq = getRpq(c.kecamatan);
  const inv = invoicesOfCustomer(id).slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const isEdit = !!edit && canEdit;

  const body = isEdit
    ? '<div class="field"><label class="field-label">Nama <span class="req">*</span></label>' +
        '<input class="input" id="ecName" value="' + esc(c.name) + '" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Telepon</label><input class="input" id="ecPhone" value="' + esc(c.phone) + '" /></div>' +
        '<div class="field"><label class="field-label">Kecamatan</label><input class="input" id="ecKec" value="' + esc(c.kecamatan) + '" /></div>' +
      "</div>" +
      '<div class="field"><label class="field-label">Alamat</label><input class="input" id="ecAddress" value="' + esc(c.address) + '" /></div>' +
      '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) +
        " Mengubah kecamatan dapat mengubah RPQ dan fee nota berikutnya; nota lama tidak berubah.</div>"
    : '<div class="stat-strip mb-16">' +
        '<div class="ss-item"><div class="ss-l">Jenis</div><div class="ss-v">' + esc(TYPE_LABEL[c.type]) + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Nota</div><div class="ss-v">' + st.count + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Total belanja</div><div class="ss-v">' + fmt.rp(st.total) + "</div></div>" +
        '<div class="ss-item"><div class="ss-l">Fee RPQ</div><div class="ss-v">' + (rpq ? rpq.feeRate + "%" : "—") + "</div></div>" +
      "</div>" +
      '<div class="kv"><span class="k">Telepon</span><span class="v">' + (c.phone ? esc(c.phone) : "—") + "</span></div>" +
      '<div class="kv"><span class="k">Kecamatan</span><span class="v">' + esc(c.kecamatan) + "</span></div>" +
      '<div class="kv"><span class="k">RPQ wilayah</span><span class="v">' + (rpq ? esc(rpq.name) + " · " + esc(rpq.contact) : "belum ada") + "</span></div>" +
      '<div class="kv"><span class="k">Alamat</span><span class="v">' + (c.address ? esc(c.address) : "—") + "</span></div>" +
      '<div class="kv"><span class="k">Terakhir belanja</span><span class="v">' + (st.last ? fmt.date(st.last) : "—") + "</span></div>" +
      '<div class="card-title mt-16" style="margin-bottom:8px">Nota terakhir</div>' +
      (inv.length ? invoiceTableHTML(inv) : '<div class="small muted">Belum ada nota.</div>');

  openDialog(
    dialogShell(
      esc(c.name),
      TYPE_LABEL[c.type] + (c.type !== "umum" ? " · Kec. " + esc(c.kecamatan) : ""),
      body,
      isEdit
        ? '<button class="btn btn-secondary" data-action="open-customer" data-id="' + c.id + '">Batal</button>' +
          '<button class="btn btn-primary" data-action="save-customer" data-id="' + c.id + '">' + icon("check", 18) + "Simpan</button>"
        : (canEdit
            ? '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button>' +
              '<button class="btn btn-primary" data-action="edit-customer" data-id="' + c.id + '">' + icon("edit", 18) + "Ubah kontak</button>"
            : '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button>'),
      { cls: "wide" }
    )
  );
}

function saveCustomer(id) {
  const c = byCustomer(id);
  if (!c || S.user.role !== "admin") return;
  const name = (($("#ecName") || {}).value || "").trim();
  if (!name) {
    toast("Nama wajib diisi", "Lengkapi nama pelanggan.", "warn");
    return;
  }
  c.name = name;
  if (c.type !== "umum") c.institution = name;
  c.phone = (($("#ecPhone") || {}).value || "").trim();
  c.kecamatan = (($("#ecKec") || {}).value || "").trim() || "—";
  c.address = (($("#ecAddress") || {}).value || "").trim() || "—";
  logAudit("Bagus", "customer.updated", "mengubah data pelanggan " + name);
  closeDialog();
  render();
  toast("Pelanggan disimpan", c.name + " · Kec. " + c.kecamatan, "success");
}

/* ------------------------------------------------------------
   TAMBAH PELANGGAN
------------------------------------------------------------ */
function openNewCustomer() {
  if (S.user.role !== "admin") return;
  const kecs = Array.from(new Set(RPQS.map((r) => r.kecamatan))).concat([TENANT.city, "Lainnya"]);
  openDialog(
    dialogShell(
      "Tambah pelanggan",
      "Lembaga mendapat tier Lembaga & fee RPQ sesuai kecamatan.",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Jenis</label>' +
          '<select class="select" id="ncType"><option value="lembaga">Lembaga</option><option value="rpq">RPQ</option><option value="umum">Umum</option></select></div>' +
        '<div class="field"><label class="field-label">Kecamatan</label>' +
          '<select class="select" id="ncKec">' + kecs.map((k) => "<option>" + esc(k) + "</option>").join("") + "</select></div>" +
      "</div>" +
      '<div class="field"><label class="field-label">Nama / instansi <span class="req">*</span></label>' +
        '<input class="input" id="ncName" placeholder="Contoh: TPQ Al-Ikhlas" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Telepon</label><input class="input" id="ncPhone" placeholder="0812-…" /></div>' +
        '<div class="field"><label class="field-label">Kontak</label><input class="input" id="ncContact" placeholder="Ust. …" /></div>' +
      "</div>" +
      '<div class="field"><label class="field-label">Alamat</label><input class="input" id="ncAddress" placeholder="Jl. …" /></div>' +
      '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) +
        " Relasi kecamatan → RPQ dipakai untuk membuat fee 5% pada nota lembaga.</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="create-customer">' + icon("check", 18) + "Simpan</button>"
    )
  );
}

function createCustomer() {
  if (S.user.role !== "admin") return;
  const name = (($("#ncName") || {}).value || "").trim();
  if (!name) {
    toast("Nama wajib diisi", "Isi nama pelanggan terlebih dahulu.", "warn");
    return;
  }
  const type = ($("#ncType") || {}).value || "lembaga";
  const c = {
    id: "c-" + Date.now(),
    type,
    name,
    institution: name,
    phone: (($("#ncPhone") || {}).value || "").trim(),
    address: (($("#ncAddress") || {}).value || "").trim() || "—",
    kecamatan: ($("#ncKec") || {}).value || "—",
    contact: (($("#ncContact") || {}).value || "").trim(),
  };
  CUSTOMERS.push(c);
  logAudit("Bagus", "customer.created", "menambahkan pelanggan " + name + " (" + TYPE_LABEL[type] + ")");
  S.pelangganTab = type;
  closeDialog();
  render();
  toast("Pelanggan ditambahkan", name + " · " + TYPE_LABEL[type], "success");
}
