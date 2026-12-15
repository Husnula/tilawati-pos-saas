/* ============================================================
   Tilawati Store — views-produk.js
   Daftar produk, detail & harga, tambah produk
   ============================================================ */
"use strict";

function productCats() {
  return ["Semua"].concat(Array.from(new Set(PRODUCTS.map((p) => p.category))));
}

function productIncomplete(p) {
  return p.prices.het == null || p.prices.rpq == null || p.prices.lembaga == null;
}

function viewProduk() {
  const canEdit = S.user.role === "admin";
  const incomplete = PRODUCTS.filter(productIncomplete).length;
  return (
    '<div class="page-head">' +
      '<div><h1 class="page-title">Produk & harga</h1>' +
        '<p class="page-sub">' + PRODUCTS.length + " produk · " + incomplete + " belum lengkap · " +
          (canEdit ? "harga dapat diubah tanpa developer" : "baca-saja untuk peran Anda") + "</p></div>" +
      '<div class="page-actions">' +
        (canEdit
          ? (planAllowsFeature("import")
              ? '<button class="btn btn-secondary" data-action="import-products">' + icon("download", 18) + 'Impor Excel</button>'
              : '<button class="btn btn-secondary" data-action="upgrade-feature" data-feature="import">' + icon("lock", 18) + 'Impor Excel</button>') +
            '<button class="btn btn-primary" data-action="new-product">' + icon("plus", 18) + "Tambah produk</button>"
          : '<span class="chip" data-action="noop">' + icon("eye", 16) + "Mode baca</span>") +
      "</div>" +
    "</div>" +
    '<div class="filters">' +
      '<div class="search grow">' + icon("search", 16) +
        '<input class="input" id="produkSearch" placeholder="Cari nama, SKU, atau barcode…" value="' + esc(S.produkQuery) + '" autocomplete="off" /></div>' +
      '<select class="select" id="produkCat" style="max-width:190px">' +
        productCats().map((c) => '<option' + (S.produkKategori === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") +
      "</select>" +
      '<span class="small muted">' + icon("info", 14) + " Harga modal hanya tampil di detail.</span>" +
    "</div>" +
    '<div class="card"><div class="table-wrap" id="produkTableWrap">' + produkTableHTML() + "</div></div>" +
    '<div class="info-note mt-16" style="margin-bottom:0">' + icon("info", 16) +
      " Nota lama tetap memakai harga saat terbit. Setiap perubahan harga tercatat di jejak audit." +
    "</div>"
  );
}

function produkTableHTML() {
  const q = (S.produkQuery || "").toLowerCase().trim();
  const cat = S.produkKategori || "Semua";
  const list = PRODUCTS.filter((p) => cat === "Semua" || p.category === cat)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.barcode || "").includes(q));
  if (!list.length) {
    return '<div class="empty" style="padding:48px 24px"><div class="empty-ico">' + icon("search", 22) +
      "</div><h4>Produk tidak ditemukan</h4><p>Coba kata kunci atau kategori lain.</p></div>";
  }
  const rows = list.map((p) => {
    const inc = productIncomplete(p);
    const low = p.type === "barang" && p.stock != null && p.stock <= p.minStock;
    return (
      '<tr>' +
        '<td class="cell-primary">' + esc(p.name) +
          '<span class="cell-sub mono">' + esc(p.sku) + " · " + esc(p.category) + '</span>' +
          (inc ? '<span class="cell-warn">' + icon("warning", 12) + " Harga belum lengkap</span>" : "") +
        "</td>" +
        '<td data-label="Kategori">' + esc(p.category) + "</td>" +
        '<td data-label="HET" class="num">' + (p.prices.het == null ? '<span class="faint">—</span>' : fmt.num(p.prices.het)) + "</td>" +
        '<td data-label="RPQ" class="num">' + (p.prices.rpq == null ? '<span class="faint">—</span>' : fmt.num(p.prices.rpq)) + "</td>" +
        '<td data-label="Lembaga" class="num">' + (p.prices.lembaga == null ? '<span class="faint">—</span>' : fmt.num(p.prices.lembaga)) + "</td>" +
        '<td data-label="Stok" class="num">' +
          (p.type === "barang" && p.stock != null
            ? '<span class="' + (low ? "strong" : "") + '"' + (low ? ' style="color:var(--warning)"' : "") + ">" + fmt.qty(p.stock) + "</span>"
            : '<span class="faint">' + (p.type === "jasa" ? "jasa" : "non-stok") + "</span>") +
        "</td>" +
        '<td data-label="Status"><span class="badge ' + (p.active ? "badge-lunas" : "badge-neutral") + '"><span class="dotw"></span>' +
          (p.active ? "Aktif" : "Nonaktif") + "</span></td>" +
        '<td class="cell-actions">' +
          '<div class="row-actions">' +
            '<button class="btn btn-ghost btn-sm" data-action="open-product" data-sku="' + p.sku + '" title="Lihat detail">' + icon("eye", 16) + "</button>" +
            (S.user.role === "admin"
              ? '<button class="btn btn-ghost btn-sm" data-action="open-product" data-sku="' + p.sku + '" title="Ubah">' + icon("edit", 16) + "</button>"
              : "") +
          "</div>" +
        "</td>" +
      "</tr>"
    );
  }).join("");
  return (
    '<table class="table stack-table"><thead><tr>' +
      "<th>Produk</th><th>Kategori</th><th class=\"num\">HET</th><th class=\"num\">RPQ</th>" +
      "<th class=\"num\">Lembaga</th><th class=\"num\">Stok</th><th>Status</th><th></th>" +
    "</tr></thead><tbody>" + rows + "</tbody></table>" +
    '<div class="row-between" style="padding:12px 16px;border-top:1px solid var(--line)">' +
      '<span class="small muted">Menampilkan ' + list.length + " dari " + PRODUCTS.length + " produk</span>" +
      '<span class="small muted">HET = harga eceran · RPQ = mitra · Lembaga = instansi</span>' +
    "</div>"
  );
}

/* ------------------------------------------------------------
   DETAIL PRODUK
------------------------------------------------------------ */
function openProduct(sku) {
  const p = bySku(sku);
  if (!p) return;
  const canEdit = S.user.role === "admin";
  const dis = canEdit ? "" : " disabled";
  const numInput = (id, val, dis2) =>
    '<input class="input" id="' + id + '" inputmode="numeric" value="' + (val == null ? "" : val) + '" placeholder="Belum diisi"' + dis2 + " />";
  const body =
    '<div class="form-row">' +
      '<div class="field"><label class="field-label" for="ppSku">SKU <span class="req">*</span></label>' +
        '<input class="input" id="ppSku" value="' + esc(p.sku) + '"' + dis + " /></div>" +
      '<div class="field"><label class="field-label" for="ppBarcode">Barcode</label>' +
        '<input class="input" id="ppBarcode" value="' + esc(p.barcode) + '" placeholder="Opsional"' + dis + " /></div>" +
    "</div>" +
    '<div class="field"><label class="field-label" for="ppName">Nama produk <span class="req">*</span></label>' +
      '<input class="input" id="ppName" value="' + esc(p.name) + '"' + dis + " /></div>" +
    '<div class="form-row">' +
      '<div class="field"><label class="field-label" for="ppCat">Kategori</label>' +
        '<select class="select" id="ppCat"' + dis + ">" +
          Array.from(new Set(PRODUCTS.map((x) => x.category))).map((c) => '<option' + (p.category === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") +
        "</select></div>" +
      '<div class="field"><label class="field-label" for="ppUnit">Satuan</label>' +
        '<input class="input" id="ppUnit" value="' + esc(p.unit) + '"' + dis + " /></div>" +
    "</div>" +
    '<div class="form-row">' +
      '<div class="field"><label class="field-label" for="ppType">Tipe</label>' +
        '<select class="select" id="ppType"' + dis + ">" +
          '<option value="barang"' + (p.type === "barang" ? " selected" : "") + ">Barang (berstok)</option>" +
          '<option value="non-stok"' + (p.type === "non-stok" ? " selected" : "") + ">Non-stok</option>" +
          '<option value="jasa"' + (p.type === "jasa" ? " selected" : "") + ">Jasa</option>" +
        "</select></div>" +
      '<div class="field"><label class="field-label" for="ppMin">Stok minimum</label>' +
        '<input class="input" id="ppMin" inputmode="numeric" value="' + p.minStock + '"' + dis + " /></div>" +
    "</div>" +
    '<div class="card-pad" style="background:var(--sunken);border-radius:var(--radius-md);margin-bottom:16px">' +
      '<div class="card-title" style="margin-bottom:10px">Harga jual per tier</div>' +
      '<div class="form-grid-2">' +
        '<div class="field" style="margin:0"><label class="field-label" for="ppHet">HET <span class="req">*</span></label>' + numInput("ppHet", p.prices.het, dis) + "</div>" +
        '<div class="field" style="margin:0"><label class="field-label" for="ppRpQ">RPQ</label>' + numInput("ppRpQ", p.prices.rpq, dis) + "</div>" +
        '<div class="field" style="margin:0"><label class="field-label" for="ppLembaga">Lembaga</label>' + numInput("ppLembaga", p.prices.lembaga, dis) + "</div>" +
        '<div class="field" style="margin:0"><label class="field-label" for="ppCabang">Modal (CABANG)</label>' + numInput("ppCabang", p.prices.cabang, dis) + "</div>" +
      "</div>" +
      '<div class="small muted mt-8">Tier kosong tidak dapat dijual; kasir melihat pesan “harga belum diisi”.</div>' +
    "</div>" +
    '<div class="form-grid-2">' +
      '<div class="card-pad" style="border:1px solid var(--line);border-radius:var(--radius-md)">' +
        '<div class="row-between mb-8"><span class="strong">Diskon kuantitas</span>' +
          '<label class="check"><input type="checkbox" id="ppDiscActive"' + (p.discount && p.discount.active ? " checked" : "") + dis + " /> Aktif</label></div>" +
        '<div class="form-row">' +
          '<div class="field" style="margin:0"><label class="field-label" for="ppDiscQty">Jika qty &gt;</label>' +
            '<input class="input" id="ppDiscQty" inputmode="numeric" value="' + (p.discount ? p.discount.minQty : "") + '" placeholder="120"' + dis + " /></div>" +
          '<div class="field" style="margin:0"><label class="field-label" for="ppDiscVal">Diskon (%)</label>' +
            '<input class="input" id="ppDiscVal" inputmode="numeric" value="' + (p.discount ? p.discount.value : "") + '" placeholder="4"' + dis + " /></div>" +
        "</div>" +
      "</div>" +
      '<div class="card-pad" style="border:1px solid var(--line);border-radius:var(--radius-md)">' +
        '<div class="row-between mb-8"><span class="strong">Dana Pembinaan</span>' +
          '<label class="check"><input type="checkbox" id="ppDanaActive"' + (p.dana && p.dana.active ? " checked" : "") + dis + " /> Aktif</label></div>" +
        '<div class="form-row">' +
          '<div class="field" style="margin:0"><label class="field-label" for="ppDanaVal">Nilai (%)</label>' +
            '<input class="input" id="ppDanaVal" inputmode="numeric" value="' + (p.dana ? p.dana.value : "") + '" placeholder="5"' + dis + " /></div>" +
          '<div class="field" style="margin:0"><label class="field-label" for="ppDanaBasis">Dikenakan pada</label>' +
            '<select class="select" id="ppDanaBasis"' + dis + ">" +
              '<option value="lembaga"' + (p.dana && p.dana.basis === "lembaga" ? " selected" : "") + ">Lembaga</option>" +
              '<option value="rpq"' + (p.dana && p.dana.basis === "rpq" ? " selected" : "") + ">RPQ</option>" +
              '<option value="all"' + (p.dana && p.dana.basis === "all" ? " selected" : "") + ">Semua tier</option>" +
            "</select></div>" +
        "</div>" +
      "</div>" +
    "</div>" +
    (p.type === "barang"
      ? '<div class="kv mt-16"><span class="k">Stok saat ini</span><span class="v">' + fmt.qty(p.stock) + " " + esc(p.unit) +
        (p.stock <= p.minStock ? ' · <span style="color:var(--warning)">di bawah minimum</span>' : "") + "</span></div>"
      : "") +
    '<div class="kv"><span class="k">Terakhir diubah</span><span class="v">' + (canEdit ? "diperbarui oleh Admin" : "07/12/2026 · Bagus") + "</span></div>" +
    (canEdit ? "" : '<div class="info-note mt-16" style="margin-bottom:0">' + icon("eye", 16) + " Anda melihat detail ini dalam mode baca-saja.</div>");

  openDialog(
    dialogShell(
      esc(p.name),
      "Detail produk & harga · " + esc(p.sku),
      body,
      canEdit
        ? '<button class="btn btn-danger" data-action="toggle-product" data-sku="' + p.sku + '">' +
            icon(p.active ? "xCircle" : "checkCircle", 18) + (p.active ? "Nonaktifkan" : "Aktifkan") + "</button>" +
          '<span class="spacer"></span>' +
          '<button class="btn btn-secondary" data-action="price-history" data-sku="' + p.sku + '">Riwayat harga</button>' +
          '<button class="btn btn-primary" data-action="save-product" data-sku="' + p.sku + '">' + icon("check", 18) + "Simpan</button>"
        : '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button>',
      { cls: "wide" }
    )
  );
}

function numField(id) {
  const el = $("#" + id);
  if (!el) return null;
  const raw = String(el.value).replace(/[^\d]/g, "");
  return raw === "" ? null : Number(raw);
}

function saveProduct(sku) {
  const p = bySku(sku);
  if (!p) return;
  const name = ($("#ppName") || {}).value || "";
  const het = numField("ppHet");
  if (!name.trim()) {
    toast("Nama produk wajib diisi", "Lengkapi nama sebelum menyimpan.", "warn");
    return;
  }
  if (het == null) {
    toast("HET wajib diisi", "Isi minimal harga HET agar produk dapat dijual.", "warn");
    return;
  }
  const before = p.prices.het;
  p.name = name.trim();
  p.barcode = (($("#ppBarcode") || {}).value || "").trim();
  p.category = ($("#ppCat") || {}).value || p.category;
  p.unit = (($("#ppUnit") || {}).value || p.unit).trim() || p.unit;
  p.type = ($("#ppType") || {}).value || p.type;
  p.minStock = numField("ppMin") || 0;
  p.prices.het = het;
  p.prices.rpq = numField("ppRpQ");
  p.prices.lembaga = numField("ppLembaga");
  p.prices.cabang = numField("ppCabang");
  const discActive = ($("#ppDiscActive") || {}).checked;
  const discQty = numField("ppDiscQty");
  const discVal = numField("ppDiscVal");
  p.discount = discActive && discQty && discVal
    ? { minQty: discQty, type: "persen", value: discVal, active: true }
    : null;
  const danaActive = ($("#ppDanaActive") || {}).checked;
  const danaVal = numField("ppDanaVal");
  p.dana = danaActive && danaVal
    ? { type: "persen", value: danaVal, basis: ($("#ppDanaBasis") || {}).value || "lembaga", active: true }
    : null;
  logAudit("Bagus", "price.updated", "menyimpan perubahan produk " + p.sku + (before !== p.prices.het ? " (HET " + fmt.num(before) + " → " + fmt.num(p.prices.het) + ")" : ""));
  closeDialog();
  render();
  toast("Produk disimpan", p.name + " · HET " + fmt.rp(p.prices.het), "success");
}

/* ------------------------------------------------------------
   TAMBAH PRODUK
------------------------------------------------------------ */
function openNewProduct() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Tambah produk",
      "Isi minimal SKU, nama, kategori, satuan, dan harga HET.",
      '<div class="form-row">' +
        '<div class="field"><label class="field-label" for="npSku">SKU <span class="req">*</span></label>' +
          '<input class="input" id="npSku" placeholder="Contoh: TLW-010" /></div>' +
        '<div class="field"><label class="field-label" for="npCat">Kategori <span class="req">*</span></label>' +
          '<select class="select" id="npCat">' + productCats().slice(1).map((c) => "<option>" + esc(c) + "</option>").join("") + "</select></div>" +
      "</div>" +
      '<div class="field"><label class="field-label" for="npName">Nama produk <span class="req">*</span></label>' +
        '<input class="input" id="npName" placeholder="Contoh: Tilawati 7" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label class="field-label" for="npUnit">Satuan</label><input class="input" id="npUnit" value="eks" /></div>' +
        '<div class="field"><label class="field-label" for="npType">Tipe</label>' +
          '<select class="select" id="npType"><option value="barang">Barang (berstok)</option><option value="non-stok">Non-stok</option><option value="jasa">Jasa</option></select></div>' +
      "</div>" +
      '<div class="form-grid-2">' +
        '<div class="field"><label class="field-label" for="npHet">HET <span class="req">*</span></label><input class="input" id="npHet" inputmode="numeric" placeholder="8100" /></div>' +
        '<div class="field"><label class="field-label" for="npRpQ">RPQ</label><input class="input" id="npRpQ" inputmode="numeric" placeholder="6750" /></div>' +
        '<div class="field"><label class="field-label" for="npLembaga">Lembaga</label><input class="input" id="npLembaga" inputmode="numeric" placeholder="8100" /></div>' +
        '<div class="field"><label class="field-label" for="npCabang">Modal (CABANG)</label><input class="input" id="npCabang" inputmode="numeric" placeholder="5580" /></div>' +
        '<div class="field"><label class="field-label" for="npStock">Stok awal</label><input class="input" id="npStock" inputmode="numeric" placeholder="0" /></div>' +
        '<div class="field"><label class="field-label" for="npMin">Stok minimum</label><input class="input" id="npMin" inputmode="numeric" value="5" /></div>' +
      "</div>" +
      '<div class="info-note" style="margin-bottom:0">' + icon("info", 16) + " Diskon kuantitas dan Dana Pembinaan dapat diatur setelah produk dibuat.</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="create-product">' + icon("check", 18) + "Simpan produk</button>",
      { cls: "wide" }
    )
  );
}

function createProduct() {
  const sku = (($("#npSku") || {}).value || "").trim().toUpperCase();
  const name = (($("#npName") || {}).value || "").trim();
  const het = numField("npHet");
  if (!sku || !name) {
    toast("Data belum lengkap", "SKU dan nama produk wajib diisi.", "warn");
    return;
  }
  if (bySku(sku)) {
    toast("SKU sudah dipakai", "Gunakan SKU lain untuk produk baru.", "error");
    return;
  }
  if (het == null) {
    toast("HET belum diisi", "Isi harga HET terlebih dahulu.", "warn");
    return;
  }
  const type = ($("#npType") || {}).value || "barang";
  const stock = type === "barang" ? numField("npStock") || 0 : null;
  const p = prod(sku, name, ($("#npCat") || {}).value || "Buku", (($("#npUnit") || {}).value || "eks").trim(),
    type, stock, numField("npMin") || 0, het, numField("npCabang"), numField("npRpQ"), numField("npLembaga"));
  PRODUCTS.push(p);
  logAudit("Bagus", "product.created", "menambahkan produk " + sku + " · " + name);
  closeDialog();
  render();
  toast("Produk ditambahkan", name + " · HET " + fmt.rp(het), "success");
}

function toggleProduct(sku) {
  const p = bySku(sku);
  if (!p || S.user.role !== "admin") return;
  p.active = !p.active;
  logAudit("Bagus", "product.status", (p.active ? "mengaktifkan" : "menonaktifkan") + " produk " + p.sku);
  closeDialog();
  render();
  toast(p.active ? "Produk diaktifkan" : "Produk dinonaktifkan", p.name, p.active ? "success" : "info");
}

function priceHistory(sku) {
  const p = bySku(sku);
  if (!p) return;
  openDialog(
    dialogShell(
      "Riwayat harga",
      esc(p.name) + " · " + esc(p.sku),
      '<table class="table stack-table"><thead><tr><th>Tier</th><th class="num">Harga</th><th>Berlaku</th><th>Diubah oleh</th></tr></thead><tbody>' +
        [["HET", "het"], ["CABANG (modal)", "cabang"], ["RPQ", "rpq"], ["LEMBAGA", "lembaga"]].map(([label, key]) =>
          "<tr><td class=\"cell-primary\">" + label + "</td><td data-label=\"Harga\" class=\"num strong\">" +
            (p.prices[key] == null ? "—" : fmt.num(p.prices[key])) + "</td><td data-label=\"Berlaku\">01/06/2026</td><td data-label=\"Diubah\">Bagus</td></tr>"
        ).join("") +
        '<tr><td class="cell-primary">HET (sebelumnya)</td><td data-label="Harga" class="num muted">' +
          (p.prices.het == null ? "—" : fmt.num(p.prices.het - 200)) + "</td><td data-label=\"Berlaku\">01/01/2026</td><td data-label=\"Diubah\">Bagus</td></tr>" +
      "</tbody></table>" +
      '<div class="small muted mt-8">Versi harga baru tidak mengubah nota yang sudah terbit.</div>',
      '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button>'
    )
  );
}

function importProducts() {
  if (S.user.role !== "admin") return;
  openDialog(
    dialogShell(
      "Impor produk dari Excel",
      "Pratinjau sebelum menulis data · template: template-impor-produk.csv",
      '<div class="card-pad" style="border:2px dashed var(--line-strong);border-radius:var(--radius-md);text-align:center;padding:32px 20px">' +
        '<div class="empty-ico" style="margin:0 auto 10px">' + icon("download", 22) + "</div>" +
        '<div class="strong">Tarik berkas .xlsx / .csv ke sini</div>' +
        '<div class="small muted mt-4">atau klik untuk memilih berkas · maksimal 2 MB</div>' +
      "</div>" +
      '<div class="info-note mt-16">' + icon("info", 16) +
        " Prototipe demo tidak mengunggah berkas. Pada aplikasi sebenarnya, impor membuka halaman pratinjau per baris (baru / ubah / galat) sebelum disimpan." +
      "</div>",
      '<button class="btn btn-secondary" data-action="close-dialog">Batal</button>' +
        '<button class="btn btn-primary" data-action="toast-demo" data-title="Pratinjau impor">Pilih berkas</button>'
    )
  );
}
