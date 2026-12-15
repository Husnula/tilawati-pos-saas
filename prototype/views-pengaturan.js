/* ============================================================
   Tilawati Store — views-pengaturan.js
   Pengaturan, pengguna, jejak audit, akun, tampilan pemilik
   ============================================================ */
"use strict";

const PROFILE = {
  name: TENANT.name,
  address: "Jl. KH. Ahmad Dahlan 12, Sidoarjo",
  phone: "0812-3456-7890",
  email: "toko@alhikmah.id",
  city: TENANT.city,
  timezone: "Asia/Jakarta",
  footer: "Barang yang sudah dibeli tidak dapat ditukar.",
};

const PREF = {
  autoPrint: false,
  feeRate: 5,
  lowStockAlert: true,
  requireRef: false,
  rounding: 0,
};

function viewPengaturan() {
  const canEdit = S.user.role === "admin";
  const showUsers = S.user.role !== "vendor";
  const tabs = [
    ["profil", "Profil toko"],
    ["rekening", "Rekening"],
    ["diskon", "Diskon"],
    ["rpq", "RPQ"],
    ["pengguna", "Pengguna"],
    ["preferensi", "Preferensi"],
    ["langganan", "Langganan"],
  ].filter(([k]) => (k !== "pengguna" && k !== "langganan") || showUsers);
  const tab = tabs.some(([k]) => k === S.pengaturanTab) ? S.pengaturanTab : "profil";
  return (
    '<div class="page-head"><div><h1 class="page-title">Pengaturan</h1>' +
      '<p class="page-sub">' + (canEdit ? "Perubahan tersimpan otomatis · tercatat di audit" : "Baca-saja untuk peran Anda") + "</p></div>" +
      '<div class="page-actions"><span class="chip" data-action="noop">' + icon("shield", 16) + (canEdit ? "Admin" : "Terbatas") + "</span></div></div>" +
    '<div class="tabs">' + tabs.map(([k, l]) =>
      '<button class="tab' + (tab === k ? " active" : "") + '" data-action="pengaturan-tab" data-tab="' + k + '">' + l + "</button>"
    ).join("") + "</div>" +
    (tab === "rekening" ? settingRekening(canEdit)
      : tab === "diskon" ? settingDiskon(canEdit)
      : tab === "rpq" ? settingRpq(canEdit)
      : tab === "pengguna" ? settingPengguna(canEdit)
      : tab === "preferensi" ? settingPreferensi(canEdit)
      : tab === "langganan" ? settingLangganan(canEdit)
      : settingProfil(canEdit))
  );
}

function settingProfil(canEdit) {
  const dis = canEdit ? "" : " disabled";
  return (
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h3>Identitas toko</h3></div><div class="card-body">' +
        '<div class="field"><label class="field-label">Nama badan / cabang</label><input class="input" id="setName" value="' + esc(PROFILE.name) + '"' + dis + " /></div>" +
        '<div class="field"><label class="field-label">Alamat</label><input class="input" id="setAddress" value="' + esc(PROFILE.address) + '"' + dis + " /></div>" +
        '<div class="form-row">' +
          '<div class="field"><label class="field-label">Telepon</label><input class="input" id="setPhone" value="' + esc(PROFILE.phone) + '"' + dis + " /></div>" +
          '<div class="field"><label class="field-label">Email</label><input class="input" id="setEmail" value="' + esc(PROFILE.email) + '"' + dis + " /></div>" +
        "</div>" +
        '<div class="field"><label class="field-label">Zona waktu</label><select class="select" id="setTimezone"' + dis + '><option>Asia/Jakarta</option><option>Asia/Makassar</option><option>Asia/Jayapura</option></select></div>' +
        '<div class="field" style="margin-bottom:0"><label class="field-label">Catatan kaki nota</label><input class="input" id="setFooter" value="' + esc(PROFILE.footer) + '"' + dis + " /></div>" +
        (canEdit ? '<div class="mt-16"><button class="btn btn-primary" data-action="save-profile">' + icon("check", 18) + "Simpan profil</button></div>" : "") +
      "</div></div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-body">' +
          '<div class="card-title mb-8">Pratinjau kop nota</div>' +
          '<div class="invoice-doc" style="border:1px solid var(--line);border-radius:var(--radius-md);padding:16px">' +
            '<div class="inv-head" style="margin-bottom:8px"><div class="inv-brand"><img src="assets/logo.png" alt="" />' +
              '<div class="inv-org">' + esc(PROFILE.name.toUpperCase()) + "<small>" + esc(PROFILE.address) + "<br>Telp. " + esc(PROFILE.phone) + " · " + esc(PROFILE.email) + "</small></div></div></div>" +
            '<div class="small muted">Catatan: ' + esc(PROFILE.footer) + "</div>" +
          "</div>" +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h3>Peran & akses</h3></div><div class="card-body" style="padding-top:4px">' +
          Object.keys(ROLE_LABEL).filter((r) => r !== "vendor" && (r !== "pemilik" || moduleOn("equity_sharing"))).map((r) =>
            '<div class="list-row"><span class="lr-ico">' + icon(roleIcon(r), 16) + '</span><div class="lr-main"><div class="lr-title">' + esc(ROLE_LABEL[r]) +
              '</div><div class="lr-sub">' + (ROLE_NAV[r] || []).length + " menu · " + esc(ROLE_META[r].desc) + "</div></div></div>"
          ).join("") +
          '<div class="small muted mt-8">Vendor tidak lagi menjadi peran tenant — akses teknis dipegang Platform Admin.</div>' +
        "</div></div>" +
      "</div>" +
    "</div>"
  );
}

function saveProfile() {
  if (S.user.role !== "admin") return;
  PROFILE.name = (($("#setName") || {}).value || PROFILE.name).trim();
  PROFILE.address = (($("#setAddress") || {}).value || PROFILE.address).trim();
  PROFILE.phone = (($("#setPhone") || {}).value || PROFILE.phone).trim();
  PROFILE.email = (($("#setEmail") || {}).value || PROFILE.email).trim();
  PROFILE.timezone = ($("#setTimezone") || {}).value || PROFILE.timezone;
  PROFILE.footer = (($("#setFooter") || {}).value || "").trim();
  logAudit("Bagus", "settings.updated", "memperbarui profil cabang");
  render();
  toast("Profil disimpan", "Kop nota memakai data terbaru.", "success");
}

function settingRekening(canEdit) {
  return (
    '<div class="dash-grid">' +
      '<div class="stack">' +
        BANK_ACCOUNTS.map((b) =>
          '<div class="bank-card"><span class="bc-ico">' + icon("bank", 18) + "</span>" +
            '<div style="min-width:0;flex:1"><div class="bc-name">' + esc(b.bank) + '</div><div class="bc-no mono">' + esc(b.number) + '</div>' +
              '<div class="small muted">a.n. ' + esc(b.name) + "</div></div>" +
            '<div class="row gap-8"><span class="badge ' + (b.active ? "badge-lunas" : "badge-neutral") + '"><span class="dotw"></span>' + (b.active ? "Aktif" : "Nonaktif") + "</span>" +
              (canEdit ? '<button class="btn btn-ghost btn-sm" data-action="toggle-bank" data-bank="' + esc(b.bank) + '">' + icon("refresh", 16) + "</button>" : "") +
            "</div>" +
          "</div>"
        ).join("") +
        (canEdit ? '<button class="btn btn-secondary" data-action="new-bank">' + icon("plus", 18) + "Tambah rekening</button>" : "") +
        '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) +
          " Menonaktifkan rekening tidak menghapusnya dari nota lama. Transfer wajib memilih rekening aktif.</div>" +
      "</div>" +
      '<div class="card" style="align-self:start"><div class="card-head"><h3>Rekap saldo</h3></div><div class="card-body">' +
        ["Tunai", "BRI", "BSI", "Mandiri"].map((m) =>
          '<div class="kv"><span class="k">' + m + '</span><span class="v num">' + fmt.rp((OPENING_DEC[m] || 0)) + "</span></div>"
        ).join("") +
        '<div class="small muted mt-8">Saldo ilustrasi awal Desember. Saldo berjalan ada di Buku kas.</div>' +
      "</div></div>" +
    "</div>"
  );
}

function toggleBank(bank) {
  if (S.user.role !== "admin") return;
  const b = BANK_ACCOUNTS.find((x) => x.bank === bank);
  if (!b) return;
  b.active = !b.active;
  logAudit("Bagus", "bank.updated", (b.active ? "mengaktifkan" : "menonaktifkan") + " rekening " + bank);
  render();
  toast(b.active ? "Rekening diaktifkan" : "Rekening dinonaktifkan", bank, "info");
}

function openNewBank() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Tambah rekening",
      "Rekening baru langsung dapat dipilih di pembayaran transfer.",
      '<div class="field"><label class="field-label">Bank</label><select class="select" id="nbBank">' +
        ["BRI", "BSI", "Mandiri", "BNI", "BTN", "Lainnya"].map((b) => "<option>" + b + "</option>").join("") + "</select></div>" +
      '<div class="field"><label class="field-label">Nomor rekening <span class="req">*</span></label><input class="input" id="nbNumber" placeholder="0123-…" /></div>' +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Atas nama</label><input class="input" id="nbName" value="' + esc(PROFILE.name) + '" /></div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="create-bank">' + icon("check", 18) + "Simpan</button>"
    )
  );
}

function createBank() {
  if (S.user.role !== "admin") return;
  const number = (($("#nbNumber") || {}).value || "").trim();
  if (!number) {
    toast("Nomor rekening wajib", "Isi nomor rekening terlebih dahulu.", "warn");
    return;
  }
  const bank = ($("#nbBank") || {}).value || "Lainnya";
  BANK_ACCOUNTS.push({ bank, number, name: (($("#nbName") || {}).value || PROFILE.name).trim(), active: true });
  logAudit("Bagus", "bank.created", "menambahkan rekening " + bank + " " + number);
  closeDialog();
  S.pengaturanTab = "rekening";
  render();
  toast("Rekening ditambahkan", bank + " · " + number, "success");
}

/* ------------------------------------------------------------
   DISKON (CRUD oleh Admin Cabang)
------------------------------------------------------------ */
function settingDiskon(canEdit) {
  const rows = DISCOUNT_RULES.map((d) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(d.name) + "</td>" +
      '<td class="num">&gt; ' + fmt.num(d.minQty) + "</td>" +
      '<td class="num">' + (d.type === "persen" ? d.value + "%" : fmt.rp(d.value) + "/unit") + "</td>" +
      '<td><span class="badge ' + (d.active ? "badge-lunas" : "badge-neutral") + '"><span class="dotw"></span>' + (d.active ? "Aktif" : "Nonaktif") + "</span></td>" +
      '<td class="right">' + (canEdit
        ? '<div class="row gap-8" style="justify-content:flex-end">' +
            '<button class="btn btn-ghost btn-sm" data-action="edit-discount" data-id="' + esc(d.id) + '" title="Ubah">' + icon("edit", 16) + "</button>" +
            '<button class="btn btn-ghost btn-sm" data-action="toggle-discount" data-id="' + esc(d.id) + '" title="Aktif/Nonaktif">' + icon("refresh", 16) + "</button>" +
            '<button class="btn btn-ghost btn-sm" data-action="delete-discount" data-id="' + esc(d.id) + '" title="Hapus">' + icon("trash", 16) + "</button>" +
          "</div>"
        : "") + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="card"><div class="card-head"><div><h3>Aturan diskon otomatis</h3>' +
      '<div class="small muted mt-4">Admin cabang dapat menambah, mengubah, dan menonaktifkan aturan diskon kuantitas.</div></div>' +
      (canEdit ? '<button class="btn btn-primary btn-sm" data-action="new-discount">' + icon("plus", 16) + "Tambah diskon</button>" : "") +
    '</div><div class="table-wrap"><table class="table"><thead><tr><th>Nama aturan</th><th class="num">Min. Qty</th><th class="num">Potongan</th><th>Status</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5" class="center muted">Belum ada aturan diskon.</td></tr>') +
    "</tbody></table></div></div>"
  );
}

function openDiscountForm(id) {
  if (S.user.role !== "admin") return;
  const d = id ? DISCOUNT_RULES.find((x) => x.id === id) : null;
  openDialog(
    dialogShell(
      d ? "Ubah aturan diskon" : "Tambah aturan diskon",
      "Aturan diskon berlaku otomatis sesuai jumlah beli minimum.",
      '<div class="field"><label class="field-label">Nama aturan <span class="req">*</span></label><input class="input" id="dcName" placeholder="mis. Diskon Grosir Buku" value="' + esc(d ? d.name : "") + '" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Minimal Qty</label><input class="input" id="dcMin" inputmode="numeric" value="' + (d ? d.minQty : 100) + '" /></div>' +
        '<div class="field"><label class="field-label">Tipe potongan</label><select class="select" id="dcType">' +
          '<option value="persen"' + (!d || d.type === "persen" ? " selected" : "") + '>Persen (%)</option>' +
          '<option value="nominal"' + (d && d.type === "nominal" ? " selected" : "") + '>Nominal (Rp/unit)</option>' +
        "</select></div>" +
      "</div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Nilai potongan <span class="req">*</span></label><input class="input" id="dcVal" inputmode="numeric" value="' + (d ? d.value : 5) + '" /></div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="save-discount" data-id="' + esc(d ? d.id : "") + '">' + icon("check", 18) + "Simpan</button>"
    )
  );
}

function saveDiscount(id) {
  if (S.user.role !== "admin") return;
  const name = (($("#dcName") || {}).value || "").trim();
  const minQty = Math.max(0, Number(($("#dcMin") || {}).value || 0));
  const type = ($("#dcType") || {}).value === "nominal" ? "nominal" : "persen";
  const value = Math.max(0, Number(($("#dcVal") || {}).value || 0));
  if (!name) { toast("Nama wajib diisi", "Masukkan nama aturan diskon.", "warn"); return; }

  const existing = id ? DISCOUNT_RULES.find((x) => x.id === id) : null;
  if (existing) {
    Object.assign(existing, { name, minQty, type, value });
    if (window.API) window.API.request("PATCH", "/discounts/" + encodeURIComponent(existing.id), { name, min_qty: minQty, kind: type, value });
    logAudit(S.user.name, "discount.updated", "mengubah diskon " + name);
    toast("Diskon diperbarui", name, "success");
  } else {
    const item = { id: "disc-" + Date.now(), name, minQty, type, value, active: true };
    DISCOUNT_RULES.push(item);
    if (window.API) {
      window.API.request("POST", "/discounts", { name, min_qty: minQty, kind: type, value, is_active: true })
        .then((res) => { if (res && res.discount && res.discount.id) item.id = res.discount.id; });
    }
    logAudit(S.user.name, "discount.created", "menambahkan diskon " + name);
    toast("Diskon ditambahkan", name, "success");
  }
  closeDialog();
  S.pengaturanTab = "diskon";
  render();
}

function toggleDiscount(id) {
  if (S.user.role !== "admin") return;
  const d = DISCOUNT_RULES.find((x) => x.id === id);
  if (!d) return;
  d.active = !d.active;
  if (window.API) window.API.request("PATCH", "/discounts/" + encodeURIComponent(d.id), { is_active: d.active });
  logAudit(S.user.name, "discount.updated", (d.active ? "mengaktifkan " : "menonaktifkan ") + d.name);
  render();
  toast(d.active ? "Diskon diaktifkan" : "Diskon dinonaktifkan", d.name, "info");
}

function deleteDiscount(id) {
  if (S.user.role !== "admin") return;
  const idx = DISCOUNT_RULES.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const [removed] = DISCOUNT_RULES.splice(idx, 1);
  if (window.API) window.API.request("DELETE", "/discounts/" + encodeURIComponent(removed.id));
  logAudit(S.user.name, "discount.deleted", "menghapus diskon " + removed.name);
  render();
  toast("Diskon dihapus", removed.name, "info");
}

/* ------------------------------------------------------------
   RPQ (CRUD oleh Admin Cabang)
------------------------------------------------------------ */
function settingRpq(canEdit) {
  const rows = RPQS.map((r, idx) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(r.name) + "</td>" +
      "<td>" + esc(r.kecamatan) + "</td>" +
      "<td>" + esc(r.contact || "—") + '<div class="small muted">' + esc(r.phone || "") + "</div></td>" +
      '<td class="num">' + r.feeRate + "%</td>" +
      '<td><span class="badge ' + (r.active ? "badge-lunas" : "badge-neutral") + '"><span class="dotw"></span>' + (r.active ? "Aktif" : "Nonaktif") + "</span></td>" +
      '<td class="right">' + (canEdit
        ? '<div class="row gap-8" style="justify-content:flex-end">' +
            '<button class="btn btn-ghost btn-sm" data-action="edit-rpq" data-id="' + idx + '" title="Ubah">' + icon("edit", 16) + "</button>" +
            '<button class="btn btn-ghost btn-sm" data-action="toggle-rpq" data-id="' + idx + '" title="Aktif/Nonaktif">' + icon("refresh", 16) + "</button>" +
            '<button class="btn btn-ghost btn-sm" data-action="delete-rpq" data-id="' + idx + '" title="Hapus">' + icon("trash", 16) + "</button>" +
          "</div>"
        : "") + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="card"><div class="card-head"><div><h3>Master RPQ & wilayah</h3>' +
      '<div class="small muted mt-4">Kelola daftar RPQ, kecamatan binaan, dan tarif fee per wilayah.</div></div>' +
      (canEdit ? '<button class="btn btn-primary btn-sm" data-action="new-rpq">' + icon("plus", 16) + "Tambah RPQ</button>" : "") +
    '</div><div class="table-wrap"><table class="table"><thead><tr><th>Nama RPQ</th><th>Kecamatan</th><th>Penanggung jawab</th><th class="num">Fee</th><th>Status</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="center muted">Belum ada data RPQ.</td></tr>') +
    "</tbody></table></div></div>"
  );
}

function openRpqForm(idxStr) {
  if (S.user.role !== "admin") return;
  const idx = idxStr !== undefined && idxStr !== "" ? Number(idxStr) : -1;
  const r = idx >= 0 ? RPQS[idx] : null;
  openDialog(
    dialogShell(
      r ? "Ubah RPQ" : "Tambah RPQ",
      "Relasi kecamatan ke RPQ menentukan perhitungan fee lembaga di wilayah tersebut.",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Nama RPQ <span class="req">*</span></label><input class="input" id="rqName" placeholder="mis. RPQ Sukolilo" value="' + esc(r ? r.name : "") + '" /></div>' +
        '<div class="field"><label class="field-label">Kecamatan <span class="req">*</span></label><input class="input" id="rqKec" placeholder="mis. Sukolilo" value="' + esc(r ? r.kecamatan : "") + '" /></div>' +
      "</div>" +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label">Penanggung jawab</label><input class="input" id="rqContact" value="' + esc(r ? r.contact : "") + '" /></div>' +
        '<div class="field"><label class="field-label">Telepon</label><input class="input" id="rqPhone" value="' + esc(r ? r.phone : "") + '" /></div>' +
      "</div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Tarif fee (%)</label><input class="input" id="rqFee" inputmode="decimal" value="' + (r ? r.feeRate : PREF.feeRate) + '" /></div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="save-rpq" data-id="' + (r ? idx : "") + '">' + icon("check", 18) + "Simpan</button>"
    )
  );
}

function saveRpq(idxStr) {
  if (S.user.role !== "admin") return;
  const name = (($("#rqName") || {}).value || "").trim();
  const kecamatan = (($("#rqKec") || {}).value || "").trim();
  const contact = (($("#rqContact") || {}).value || "").trim();
  const phone = (($("#rqPhone") || {}).value || "").trim();
  const feeRate = Math.max(0, Number(($("#rqFee") || {}).value || 0));
  if (!name || !kecamatan) { toast("Data belum lengkap", "Nama RPQ dan kecamatan wajib diisi.", "warn"); return; }

  const idx = idxStr !== undefined && idxStr !== "" ? Number(idxStr) : -1;
  const existing = idx >= 0 ? RPQS[idx] : null;
  if (existing) {
    Object.assign(existing, { name, kecamatan, contact, phone, feeRate });
    if (window.API && existing.id) {
      window.API.request("PATCH", "/rpqs/" + encodeURIComponent(existing.id), { name, district: kecamatan, contact, phone, fee_rate: feeRate });
    }
    logAudit(S.user.name, "rpq.updated", "mengubah RPQ " + name);
    toast("RPQ diperbarui", name, "success");
  } else {
    const item = { name, kecamatan, contact, phone, feeRate, active: true };
    RPQS.push(item);
    if (window.API) {
      window.API.request("POST", "/rpqs", { name, district: kecamatan, contact, phone, fee_rate: feeRate, is_active: true })
        .then((res) => { if (res && res.rpq && res.rpq.id) item.id = res.rpq.id; });
    }
    logAudit(S.user.name, "rpq.created", "menambahkan RPQ " + name);
    toast("RPQ ditambahkan", name, "success");
  }
  closeDialog();
  S.pengaturanTab = "rpq";
  render();
}

function toggleRpq(idxStr) {
  if (S.user.role !== "admin") return;
  const r = RPQS[Number(idxStr)];
  if (!r) return;
  r.active = !r.active;
  if (window.API && r.id) window.API.request("PATCH", "/rpqs/" + encodeURIComponent(r.id), { is_active: r.active });
  logAudit(S.user.name, "rpq.updated", (r.active ? "mengaktifkan " : "menonaktifkan ") + r.name);
  render();
  toast(r.active ? "RPQ diaktifkan" : "RPQ dinonaktifkan", r.name, "info");
}

function deleteRpq(idxStr) {
  if (S.user.role !== "admin") return;
  const idx = Number(idxStr);
  if (idx < 0 || idx >= RPQS.length) return;
  const [removed] = RPQS.splice(idx, 1);
  if (window.API && removed.id) window.API.request("DELETE", "/rpqs/" + encodeURIComponent(removed.id));
  logAudit(S.user.name, "rpq.deleted", "menghapus RPQ " + removed.name);
  render();
  toast("RPQ dihapus", removed.name, "info");
}

function settingPengguna(canEdit) {
  const rows = Object.keys(USERS).map((key) => {
    const u = USERS[key];
    return (
      "<tr>" +
        '<td class="cell-primary">' + esc(u.name) + '<span class="cell-sub">' + esc(u.email) + "</span></td>" +
        '<td data-label="Peran"><span class="badge badge-neutral">' + icon(roleIcon(u.role), 12) + " " + esc(ROLE_LABEL[u.role]) + "</span></td>" +
        '<td data-label="Status"><span class="badge badge-lunas"><span class="dotw"></span>Aktif</span></td>' +
        '<td data-label="Login terakhir">' + (u.role === "kasir" ? "10/12 14:20" : u.role === "vendor" ? "10/12 09:05" : "10/12 14:25") + "</td>" +
        '<td class="cell-actions">' + (canEdit && key !== "admin"
          ? '<div class="row-actions"><button class="btn btn-ghost btn-sm" data-action="reset-password" data-user="' + esc(u.name) + '" title="Reset kata sandi">' + icon("lock", 16) + "</button></div>"
          : "") + "</td>" +
      "</tr>"
    );
  }).join("");
  return (
    '<div class="card mb-16"><div class="card-head"><div><h3>Pengguna & peran</h3>' +
      '<div class="small muted mt-4">Satu orang dapat memiliki dua peran terpisah (contoh: Admin & Pemilik Saham).</div></div>' +
      (canEdit ? '<button class="btn btn-primary btn-sm" data-action="new-user">' + icon("userPlus", 16) + "Tambah pengguna</button>" : "") + "</div>" +
      '<div class="table-wrap"><table class="table stack-table"><thead><tr><th>Nama</th><th>Peran</th><th>Status</th><th>Login terakhir</th><th></th></tr></thead><tbody>' +
        rows + "</tbody></table></div></div>" +
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h3>Matriks akses</h3></div><div class="card-body" style="padding-top:4px">' +
        '<div class="kv"><span class="k">Kasir</span><span class="v small">Kasir, produk (baca), stok, pelanggan</span></div>' +
        '<div class="kv"><span class="k">Admin Toko</span><span class="v small">Semua operasional + harga, keuangan, laporan</span></div>' +
        '<div class="kv"><span class="k">Pengawas</span><span class="v small">Dashboard, laporan, stok, keuangan (baca)</span></div>' +
        (moduleOn("equity_sharing")
          ? '<div class="kv"><span class="k">Pemilik Saham</span><span class="v small">Keuntungan saya, tabel pemilik (baca)</span></div>'
          : '<div class="kv"><span class="k">Vendor</span><span class="v small">Bukan peran tenant · dipegang Platform Admin</span></div>') +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h3>Keamanan</h3></div><div class="card-body" style="padding-top:4px">' +
        '<div class="kv"><span class="k">Kebijakan sandi</span><span class="v">Minimal 8 karakter</span></div>' +
        '<div class="kv"><span class="k">Gagal login</span><span class="v">Terkunci 5 menit setelah 5×</span></div>' +
        '<div class="kv"><span class="k">Sesi</span><span class="v">12 jam · dapat dicabut</span></div>' +
        '<div class="kv"><span class="k">Audit</span><span class="v">Semua aksi uang & harga dicatat</span></div>' +
        '<button class="btn btn-secondary btn-sm mt-16" data-action="navigate" data-route="audit">' + icon("shield", 16) + "Buka jejak audit</button>" +
      "</div></div>" +
    "</div>"
  );
}

function openNewUser() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Tambah pengguna",
      "Kata sandi awal dikirim sebagai tautan sekali pakai (demo).",
      '<div class="field"><label class="field-label">Nama <span class="req">*</span></label><input class="input" id="nuName" placeholder="Nama lengkap" /></div>' +
      '<div class="field"><label class="field-label">Email <span class="req">*</span></label><input class="input" id="nuEmail" placeholder="nama@tilawati.org" /></div>' +
      '<div class="field"><label class="field-label">Peran</label><select class="select" id="nuRole">' +
        visibleRoles().map((r) => '<option value="' + r + '">' + esc(ROLE_LABEL[r]) + "</option>").join("") +
        "</select></div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label">Toko</label><input class="input" value="' + esc(PROFILE.name) + '" disabled /></div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="create-user">' + icon("check", 18) + "Kirim undangan</button>"
    )
  );
}

function createUser() {
  if (S.user.role !== "admin") return;
  const name = (($("#nuName") || {}).value || "").trim();
  const email = (($("#nuEmail") || {}).value || "").trim();
  if (!name || !email) {
    toast("Data belum lengkap", "Nama dan email wajib diisi.", "warn");
    return;
  }
  const role = ($("#nuRole") || {}).value || "kasir";
  USERS["u" + Date.now()] = {
    name, role, email,
    initials: name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase(),
  };
  logAudit("Bagus", "user.created", "mengundang " + name + " sebagai " + ROLE_LABEL[role]);
  closeDialog();
  render();
  toast("Undangan terkirim", name + " · " + ROLE_LABEL[role], "success");
}

function settingPreferensi(canEdit) {
  const dis = canEdit ? "" : " disabled";
  const chk = (id, label, val) =>
    '<label class="check" style="padding:8px 0"><input type="checkbox" id="' + id + '"' + (val ? " checked" : "") + dis + " /><span>" + label + "</span></label>";
  return (
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h3>Operasional kasir</h3></div><div class="card-body">' +
        chk("prefPrint", "Cetak struk otomatis setelah pembayaran", PREF.autoPrint) +
        chk("prefLow", "Peringatkan saat stok menyentuh minimum", PREF.lowStockAlert) +
        chk("prefRef", "Wajib nomor referensi untuk transfer", PREF.requireRef) +
        '<div class="field mt-8"><label class="field-label">Tarif fee RPQ default (%)</label><input class="input" id="prefFee" inputmode="numeric" value="' + PREF.feeRate + '"' + dis + " /></div>" +
        (canEdit ? '<button class="btn btn-primary mt-8" data-action="save-pref">' + icon("check", 18) + "Simpan preferensi</button>" : "") +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h3>Mode demo</h3></div><div class="card-body">' +
        '<div class="info-note" style="margin-bottom:12px">' + icon("info", 16) +
          " Prototipe ini memakai data fiktif di memori browser. Muat ulang halaman untuk mengembalikan data awal.</div>" +
        '<div class="kv"><span class="k">Peran aktif</span><span class="v">' + esc(ROLE_LABEL[S.user.role]) + "</span></div>" +
        '<div class="kv"><span class="k">Tanggal demo</span><span class="v">' + fmt.dateLong(TODAY) + "</span></div>" +
        "<div class=\"kv\"><span class=\"k\">Versi</span><span class=\"v\">v1.2 · build 2026.12.10</span></div>" +
        '<div class="stack-sm mt-16"><button class="btn btn-secondary btn-block" data-action="switch-role-open">' + icon("refresh", 18) + "Ganti peran</button>" +
          '<button class="btn btn-secondary btn-block" data-action="reset-demo">' + icon("refresh", 18) + "Muat ulang data demo</button></div>" +
      "</div></div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   LANGGANAN (SaaS)
------------------------------------------------------------ */
function settingLangganan(canEdit) {
  const p = currentPlan();
  const cap = (v, satuan) => (v === Infinity || v >= 99 ? "tanpa batas" : v + " " + satuan);
  const invoices = [
    { no: "INV/2026/0012", date: "15/12/2026", amount: p.price, status: "Lunas" },
    { no: "INV/2026/0011", date: "15/11/2026", amount: p.price, status: "Lunas" },
    { no: "INV/2026/0010", date: "15/10/2026", amount: p.price, status: "Lunas" },
  ];
  return (
    '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><div><h3>Paket aktif</h3>' +
        '<div class="small muted mt-4">Tagihan berikutnya 15 Jan 2027 · transfer manual</div></div>' +
        '<span class="badge badge-lunas"><span class="dotw"></span>' + esc(TENANT.status.toUpperCase()) + "</span></div>" +
        '<div class="card-body">' +
          '<div class="plan-now"><div class="pn-name">Paket ' + esc(p.name) + '</div>' +
            '<div class="pn-price num">Rp' + fmt.num(p.price) + '<span>/bulan</span></div>' +
            '<div class="small muted">' + esc(p.tagline) + "</div></div>" +
          '<div class="kv mt-16"><span class="k">Pengguna</span><span class="v">' + cap(p.maxUsers, "akun") + "</span></div>" +
          '<div class="kv"><span class="k">Rekening</span><span class="v">' + cap(p.maxBanks, "rekening") + "</span></div>" +
          '<div class="kv"><span class="k">Pengeluaran</span><span class="v">' + (p.maxExpenses === Infinity ? "tanpa batas" : "maks " + p.maxExpenses + " entri") + "</span></div>" +
          '<div class="kv"><span class="k">Modul saham</span><span class="v">' + (moduleOn("equity_sharing") ? "aktif (add-on)" : "tidak aktif") + "</span></div>" +
          '<div class="kv"><span class="k">PPN</span><span class="v">belum termasuk</span></div>' +
          (canEdit
            ? '<div class="stack-sm mt-16">' +
                '<button class="btn btn-primary btn-block" data-action="switch-plan-open">' + icon("arrowRight", 18) + (TENANT.plan === "basic" ? "Naikkan ke Paket Lengkap" : "Kelola paket") + "</button>" +
                '<button class="btn btn-secondary btn-block" data-action="toggle-module" data-module="equity_sharing">' + icon("refresh", 18) + (moduleOn("equity_sharing") ? "Matikan" : "Aktifkan") + " modul pembagian saham</button>" +
              "</div>"
            : '<div class="info-note mt-16" style="margin-bottom:0">' + icon("eye", 16) + " Hanya Admin Toko yang dapat mengubah paket.</div>") +
        "</div></div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>Isi paket ' + esc(p.name) + "</h3></div>" +
          '<div class="card-body" style="padding-top:8px"><ul class="plan-list">' +
            p.includes.map((f) => "<li>" + icon("check", 14) + esc(f) + "</li>").join("") +
            p.excludes.map((f) => '<li class="off">' + icon("close", 14) + esc(f) + "</li>").join("") +
          "</ul></div></div>" +
        '<div class="card"><div class="card-head"><h3>Riwayat tagihan</h3></div>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Invoice</th><th>Tanggal</th><th class="num">Jumlah</th><th>Status</th></tr></thead><tbody>' +
            invoices.map((i) => "<tr>" +
              '<td class="cell-primary mono">' + esc(i.no) + "</td>" +
              '<td data-label="Tanggal">' + esc(i.date) + "</td>" +
              '<td data-label="Jumlah" class="num">' + fmt.rp(i.amount) + "</td>" +
              '<td data-label="Status"><span class="badge badge-lunas">' + esc(i.status) + "</span></td></tr>").join("") +
          "</tbody></table></div></div>" +
        '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) +
          " Kalau tagihan lewat 7 hari, aplikasi masuk mode baca-saja — kasir & struk tetap jalan. Data tidak pernah dihapus." +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   JEJAK AUDIT
------------------------------------------------------------ */
function viewAudit() {
  if (!S.auditUser) S.auditUser = "Semua";
  if (!S.auditQuery) S.auditQuery = "";
  const list = auditFiltered();
  const users = Array.from(new Set(AUDIT.map((a) => a.user)));
  return (
    '<div class="page-head"><div><h1 class="page-title">Jejak audit</h1>' +
      '<p class="page-sub">' + AUDIT.length + " peristiwa · baca-saja · filter tanggal, pengguna, atau kata kunci</p></div>" +
      '<div class="page-actions"><button class="btn btn-secondary" data-action="export-audit">' + icon("download", 18) + "Ekspor</button></div></div>" +
    '<div class="filters">' +
      '<div class="search grow">' + icon("search", 16) +
        '<input class="input" id="auditSearch" placeholder="Cari aksi atau detail…" value="' + esc(S.auditQuery) + '" autocomplete="off" /></div>' +
      '<select class="select" id="auditUser" style="max-width:180px"><option>Semua</option>' +
        users.map((u) => '<option' + (S.auditUser === u ? " selected" : "") + ">" + esc(u) + "</option>").join("") + "</select>" +
      '<span class="chip" data-action="noop">' + icon("calendar", 14) + "01/12 – 10/12/2026</span>" +
    "</div>" +
    '<div class="card"><div class="table-wrap" id="auditTableWrap">' + auditTableHTML() + "</div>" +
      '<div class="small muted" style="padding:12px 16px;border-top:1px solid var(--line)">Menampilkan ' + list.length + " dari " + AUDIT.length + " peristiwa</div>" +
    "</div>" +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("shield", 16) +
      " Jejak audit tidak dapat diubah atau dihapus, termasuk oleh Admin. Peran Vendor hanya dapat membacanya." +
    "</div>"
  );
}

function auditFiltered() {
  const q = (S.auditQuery || "").toLowerCase().trim();
  return AUDIT.filter((a) => S.auditUser === "Semua" || a.user === S.auditUser)
    .filter((a) => !q || a.detail.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.user.toLowerCase().includes(q));
}

function auditRowsHTML() {
  const list = auditFiltered();
  const rows = list.map((a) =>
    "<tr>" +
      '<td class="cell-primary">' + fmt.date(a.at.slice(0, 10)) + '<span class="cell-sub">' + fmt.time(a.at) + "</span></td>" +
      '<td data-label="Pengguna">' + esc(a.user) + "</td>" +
      '<td data-label="Aksi"><span class="badge badge-neutral">' + icon(auditIcon(a.action), 12) + " " + esc(a.action) + "</span></td>" +
      '<td data-label="Detail">' + esc(a.detail) + "</td>" +
    "</tr>"
  ).join("");
  return rows || '<tr><td colspan="4" class="muted">Tidak ada peristiwa yang cocok.</td></tr>';
}

function auditTableHTML() {
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Detail</th></tr></thead>" +
      "<tbody>" + auditRowsHTML() + "</tbody></table>"
  );
}

/* ------------------------------------------------------------
   AKUN
------------------------------------------------------------ */function viewAkun() {
  const u = S.user;
  const routes = (ROLE_NAV[u.role] || []).filter((r) => r !== "keuangan");
  return (
    '<div class="page-head"><div><h1 class="page-title">Akun</h1><p class="page-sub">Profil, peran, dan sesi perangkat</p></div></div>' +
    '<div class="grid-2">' +
      '<div class="card"><div class="card-body" style="text-align:center;padding:28px">' +
        '<div class="avatar" style="width:64px;height:64px;font-size:20px;margin:0 auto 12px">' + esc(u.initials) + "</div>" +
        '<div style="font-size:18px;font-weight:600">' + esc(u.name) + "</div>" +
        '<div class="small muted">' + esc(u.email) + "</div>" +
        '<div class="mt-8"><span class="badge badge-lunas">' + icon(roleIcon(u.role), 12) + " " + esc(ROLE_LABEL[u.role]) + "</span></div>" +
        '<div class="stat-strip mt-16" style="justify-content:center">' +
          '<div class="ss-item"><div class="ss-l">' + (u.role === "superadmin" ? "Platform" : "Toko") + '</div><div class="ss-v">' + esc(u.role === "superadmin" ? "Tilawati Store" : TENANT.city) + "</div></div>" +
          '<div class="ss-item"><div class="ss-l">Bahasa</div><div class="ss-v">Indonesia</div></div>' +
          '<div class="ss-item"><div class="ss-l">Zona waktu</div><div class="ss-v">WIB</div></div>' +
        "</div>" +
        '<div class="stack-sm mt-16"><button class="btn btn-primary btn-block" data-action="switch-role-open">' + icon("refresh", 18) + "Ganti peran (demo)</button>" +
          '<button class="btn btn-secondary btn-block" data-action="logout">' + icon("logout", 18) + "Keluar</button></div>" +
      "</div></div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>Hak akses peran ini</h3></div><div class="card-body" style="padding-top:4px">' +
          '<div class="small muted mb-8">' + esc(ROLE_META[u.role].desc) + "</div>" +
          routes.map((r) => '<div class="list-row"><span class="lr-ico">' + icon(NAV_META[r].icon, 16) + '</span><div class="lr-main"><div class="lr-title">' +
            esc(NAV_META[r].label) + "</div></div>" + icon("check", 14) + "</div>").join("") +
          (u.role === "pemilik" ? '<div class="list-row"><span class="lr-ico">' + icon("pie", 16) + '</span><div class="lr-main"><div class="lr-title">Tabel pemilik</div></div>' + icon("check", 14) + "</div>" : "") +
          '<div class="info-note mt-8" style="margin-bottom:0">' + icon("lock", 16) + " Hak akses mengikuti matriks PRD §4.2. Halaman di luar peran akan menampilkan 403.</div>" +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h3>Sesi & keamanan</h3></div><div class="card-body" style="padding-top:4px">' +
          '<div class="kv"><span class="k">Perangkat ini</span><span class="v">Chrome · Windows · sekarang</span></div>' +
          '<div class="kv"><span class="k">Sesi dimulai</span><span class="v">10/12/2026 14:25</span></div>' +
          '<div class="kv"><span class="k">Kedaluwarsa</span><span class="v">12 jam</span></div>' +
          '<button class="btn btn-secondary btn-sm mt-8" data-action="toast-demo" data-title="Tautan reset dikirim">' + icon("lock", 16) + "Kirim tautan reset sandi</button>" +
        "</div></div>" +
      "</div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   KEUNTUNGAN SAYA (PEMILIK)
------------------------------------------------------------ */
function ownerPeriodCard(s) {
  return (
    '<div class="owner-card" style="margin-bottom:8px">' +
      '<span class="oc-avatar">' + esc(s.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase()) + "</span>" +
      '<div class="oc-main"><div class="oc-name">' + esc(s.name) + "</div>" +
        '<div class="oc-sub">' + s.shares + " lembar · " + fmt.pct((s.shares / TOTAL_SHARES) * 100, 3) + "</div></div>" +
      '<div class="oc-hak"><div class="v">' + fmt.rp(s.amount) + '</div><div class="small">' +
        '<span class="badge ' + (s.status === "dibayar" ? "badge-dibayar" : "badge-dihitung") + '">' + s.status.toUpperCase() + "</span></div></div>" +
    "</div>"
  );
}

function viewKeuntunganSaya() {
  const me = PERIOD.distributions.find((s) => s.name === "Bagus AR") || PERIOD.distributions[0];
  return (
    '<div class="page-head"><div><h1 class="page-title">Keuntungan Saya</h1>' +
      '<p class="page-sub">Periode ' + PERIOD.code + " · " + PERIOD.label + " · baca-saja</p></div></div>" +
    '<div class="dash-grid">' +
      '<div class="stack">' +
        '<div class="profit-summary">' +
          '<div class="small muted">Laba bersih ' + PERIOD.code + "</div>" +
          '<div class="ph-value" style="font-size:30px;font-weight:600;letter-spacing:-0.01em;margin-top:4px;font-variant-numeric:tabular-nums">' + fmt.rp(PERIOD.net) + "</div>" +
          '<div class="profit-hero" style="margin:16px 0 0"><div><div class="small muted">Hak Anda · 10 lembar · 31,25%</div>' +
            '<div class="ph-value" style="color:var(--primary-strong)">' + fmt.rp(me.amount) + "</div></div>" +
            '<span class="badge ' + (me.status === "dibayar" ? "badge-dibayar" : "badge-dihitung") + '">' + icon("checkCircle", 12) + " " + me.status.toUpperCase() + "</span></div>" +
          (me.status === "dibayar"
            ? '<div class="small muted mt-8">Dibayar ' + fmt.date(me.paidAt) + " · " + esc(me.method || "Transfer") + "</div>"
            : '<div class="small muted mt-8">Menunggu penutupan periode oleh Admin.</div>') +
        "</div>" +
        '<div class="card"><div class="card-head"><h3>Rincian perhitungan</h3></div><div class="card-body">' +
          '<div class="profit-line"><span class="lbl">Omzet penjualan</span><span class="val">' + fmt.rp(PERIOD.revenue) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">− HPP</span><span class="val">−' + fmt.rp(PERIOD.cogs) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">= Laba kotor</span><span class="val">' + fmt.rp(PERIOD.gross) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">− Pengeluaran</span><span class="val">−' + fmt.rp(PERIOD.expenses) + "</span></div>" +
          '<div class="profit-line total"><span class="lbl">= Laba bersih</span><span class="val">' + fmt.rp(PERIOD.net) + "</span></div>" +
          '<div class="profit-line"><span class="lbl">Hak 10 lembar</span><span class="val">10 / 32 × ' + fmt.rp(PERIOD.net) + "</span></div>" +
          '<div class="small muted mt-8">Angka ini dapat diperiksa dari omzet, HPP, dan pengeluaran posted. Tidak ada biaya tersembunyi.</div>' +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h3>Pembagian (' + PERIOD.distributions.length + ' pemilik, terbuka)</h3>' +
          '<button class="btn btn-ghost btn-sm" data-action="navigate" data-route="tabel-pemilik">Lihat tabel ' + icon("arrowRight", 16) + "</button></div>" +
          '<div class="card-body" style="padding-top:4px">' + PERIOD.distributions.map(ownerPeriodCard).join("") +
            '<div class="small muted mt-8">Penyeimbang pembulatan menjaga Σ hak tepat ' + fmt.rp(PERIOD.net) + ".</div>" +
          "</div></div>" +
      "</div>" +
      '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>Riwayat periode</h3></div><div class="card-body" style="padding-top:4px">' +
          '<div class="list-row"><span class="lr-ico">' + icon("pie", 16) + '</span><div class="lr-main"><div class="lr-title">Q3 2026</div><div class="lr-sub">Jul – Sep · dibayar 12/10/2026</div></div><div class="right"><div class="strong num">' + fmt.rp(2875000) + "</div></div></div>" +
          '<div class="list-row"><span class="lr-ico">' + icon("pie", 16) + '</span><div class="lr-main"><div class="lr-title">Q2 2026</div><div class="lr-sub">Apr – Jun · dibayar 11/07/2026</div></div><div class="right"><div class="strong num">' + fmt.rp(2562500) + "</div></div></div>" +
          '<div class="list-row"><span class="lr-ico">' + icon("pie", 16) + '</span><div class="lr-main"><div class="lr-title">Q1 2026</div><div class="lr-sub">Jan – Mar · dibayar 10/04/2026</div></div><div class="right"><div class="strong num">' + fmt.rp(2312500) + "</div></div></div>" +
          '<div class="list-row"><span class="lr-ico">' + icon("pie", 16) + '</span><div class="lr-main"><div class="lr-title">' + PERIOD.code + '</div><div class="lr-sub">' + PERIOD.label + " · " + me.status + '</div></div><div class="right"><div class="strong num">' + fmt.rp(me.amount) + "</div></div></div>" +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h3>Rekening penerimaan</h3></div><div class="card-body" style="padding-top:4px">' +
          BANK_ACCOUNTS.map((b) =>
            '<div class="bank-card" style="margin-bottom:8px"><span class="bc-ico">' + icon("bank", 18) + "</span>" +
              '<div style="min-width:0;flex:1"><div class="bc-name">' + esc(b.bank) + '</div><div class="bc-no mono">' + esc(b.number) + '</div></div></div></div>'
          ).join("") +
          '<div class="small muted">Perubahan rekening dilakukan Admin. Pemilik tidak dapat mengubah data.</div>' +
        "</div></div>" +
        '<div class="info-note" style="margin-bottom:0">' + icon("lock", 16) +
          " Peran Pemilik Saham bersifat baca-saja: tidak ada menu Kasir, Pengeluaran, atau pengubahan harga." +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   TABEL PEMILIK (semua peran terkait)
------------------------------------------------------------ */
function viewTabelPemilik() {
  const rows = PERIOD.distributions.map((s) =>
    "<tr>" +
      '<td class="cell-primary">' + esc(s.name) + "</td>" +
      '<td data-label="Lembar" class="num">' + s.shares + "</td>" +
      '<td data-label="Porsi" class="num">' + fmt.pct((s.shares / TOTAL_SHARES) * 100, 3) + "</td>" +
      '<td data-label="Hak" class="num strong">' + fmt.rp(s.amount) + "</td>" +
      '<td data-label="Status"><span class="badge ' + (s.status === "dibayar" ? "badge-dibayar" : "badge-dihitung") + '">' + s.status.toUpperCase() + "</span>" +
        (s.paidAt ? '<span class="cell-sub">' + fmt.date(s.paidAt) + " · " + esc(s.method || "") + "</span>" : "") + "</td>" +
    "</tr>"
  ).join("");
  return (
    '<div class="page-head"><div><h1 class="page-title">Tabel Pemilik</h1>' +
      '<p class="page-sub">' + TOTAL_SHARES + " lembar · " + SHAREHOLDERS.length + " pemilik · periode " + PERIOD.code + "</p></div>" +
      '<div class="page-actions"><button class="btn btn-secondary" data-action="print-profit">' + icon("print", 18) + "Cetak</button></div></div>" +
    '<div class="metric-grid mb-16">' +
      metricCard("Laba bersih", fmt.rp(PERIOD.net), PERIOD.label, "pie") +
      metricCard("Total lembar", String(TOTAL_SHARES), SHAREHOLDERS.length + " pemilik", "users") +
      metricCard("Sudah dibayar", fmt.rp(sum(PERIOD.distributions.filter((s) => s.status === "dibayar"), "amount")), PERIOD.distributions.filter((s) => s.status === "dibayar").length + " pemilik", "coins") +
      metricCard("Belum dibayar", fmt.rp(sum(PERIOD.distributions.filter((s) => s.status !== "dibayar"), "amount")), PERIOD.distributions.filter((s) => s.status !== "dibayar").length + " pemilik", "wallet") +
    "</div>" +
    '<div class="card"><div class="card-head"><h3>Pembagian ' + PERIOD.code + "</h3>" +
      '<span class="badge badge-neutral">' + icon("eye", 12) + " terbuka" + "</span></div>" +
      '<div class="table-wrap"><table class="table stack-table"><thead><tr><th>Pemilik</th><th class="num">Lembar</th><th class="num">Porsi</th><th class="num">Hak</th><th>Status</th></tr></thead>' +
        "<tbody>" + rows + "</tbody>" +
        '<tfoot><tr><td>Total</td><td class="num" data-label="Lembar">' + TOTAL_SHARES + '</td><td class="num" data-label="Porsi">100,0%</td><td class="num" data-label="Hak">' + fmt.rp(sum(PERIOD.distributions, "amount")) + "</td><td></td></tr></tfoot></table></div>" +
    "</div>" +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
      " Hak dihitung dari lembar saham, bukan jabatan. Admin dan Pengurus yang juga pemilik tetap menerima hak sesuai lembar." +
    "</div>"
  );
}
