/* ============================================================
   Tilawati Store — plan.js
   Paket langganan, gerbang fitur, dan modul khusus per tenant.
   Satu tempat untuk mengubah isi paket — jangan disebar.
   ============================================================ */
"use strict";

/* ------------------------------------------------------------
   TENANT AKTIF (demo)
   Di produksi objek ini datang dari sesi + database.
------------------------------------------------------------ */
const TENANT = {
  name: "Toko Kitab Al-Hikmah",
  slug: "al-hikmah",
  city: "Sidoarjo",
  plan: "basic", // basic | lengkap
  status: "active", // trial | active | grace | read_only
  trialDaysLeft: 0,
  modules: {
    // Modul khusus yang tidak dijual di paket mana pun.
    // Menyala hanya untuk tenant yang membelinya (mis. tenant yang membeli add-on).
    equity_sharing: false,
  },
};

/* ------------------------------------------------------------
   KATALOG PAKET
------------------------------------------------------------ */
const PLANS = {
  basic: {
    key: "basic",
    name: "Basic",
    price: 49000,
    tagline: "Operasional toko sehari-hari",
    maxUsers: 2,
    maxBanks: 2,
    maxExpenses: 20,
    includes: [
      "Kasir, struk, dan faktur",
      "Produk dengan 4 tingkat harga",
      "Stok & opname",
      "Pelanggan, lembaga & RPQ",
      "Pengeluaran (maks 20 entri)",
      "Laporan bulan berjalan",
      "2 rekening & logo sendiri",
    ],
    excludes: ["Buku kas", "Rekap fee RPQ", "Jejak audit", "Ekspor & impor data"],
  },
  lengkap: {
    key: "lengkap",
    name: "Lengkap",
    price: 99000,
    tagline: "Untuk toko yang perlu pembukuan",
    maxUsers: 6,
    maxBanks: 99,
    maxExpenses: Infinity,
    includes: [
      "Semua isi paket Basic",
      "Pengeluaran tanpa batas",
      "Buku kas & tutup periode",
      "Rekap fee RPQ",
      "Semua laporan + ekspor CSV/PDF",
      "Impor produk dari Excel",
      "Jejak audit 90 hari",
      "6 pengguna, rekening tanpa batas",
      "Tanpa tulisan \u201cPowered by\u201d di struk",
    ],
    excludes: [],
  },
};

/* ------------------------------------------------------------
   PETA RUTE → KEBUTUHAN PAKET
   basic   = tersedia sejak paket Basic
   lengkap = hanya paket Lengkap
   module: = butuh modul khusus tenant
------------------------------------------------------------ */
const ROUTE_PLAN = {
  dashboard: "basic",
  kasir: "basic",
  produk: "basic",
  stok: "basic",
  pelanggan: "basic",
  pengaturan: "basic",
  akun: "basic",
  pengeluaran: "basic", // terbatas, bukan terkunci
  laporan: "basic", // terbatas, bukan terkunci
  bukukas: "lengkap",
  keuntungan: "lengkap",
  audit: "lengkap",
  "keuntungan-saya": "module:equity_sharing",
  "tabel-pemilik": "module:equity_sharing",
};

/* Fitur yang bukan rute (tombol/aksi) */
const FEATURES = {
  export: { label: "Ekspor data", need: "lengkap" },
  import: { label: "Impor produk dari Excel", need: "lengkap" },
  audit: { label: "Jejak audit", need: "lengkap" },
  finance_full: { label: "Buku kas & tutup periode", need: "lengkap" },
  fee_rpq: { label: "Rekap fee RPQ", need: "lengkap" },
  equity: { label: "Pembagian saham", need: "module:equity_sharing" },
};

/* Salinan untuk layar terkunci */
const LOCK_COPY = {
  bukukas: {
    title: "Buku kas",
    desc: "Saldo berjalan tiap rekening, mutasi masuk-keluar, dan penutupan periode ada di paket Lengkap.",
    perks: [
      "Saldo tiap rekening terisi otomatis dari transaksi",
      "Mutasi tunai & transfer dalam satu halaman",
      "Tutup periode dengan selisih yang dijelaskan",
    ],
  },
  keuntungan: {
    title: "Keuntungan periode",
    desc: "Laba bersih, pengeluaran, dan pembagian ke pemilik dihitung sekali klik di paket Lengkap.",
    perks: [
      "Laba kotor dikurangi pengeluaran, otomatis",
      "Rekap per pemilik & bukti pembagian",
      "Cetak laporan laba untuk rapat",
    ],
  },
  audit: {
    title: "Jejak audit",
    desc: "Siapa mengubah harga, membatalkan nota, atau menghapus pengeluaran — semuanya tercatat di paket Lengkap.",
    perks: [
      "Riwayat 90 hari, bisa difilter per pengguna",
      "Bukti untuk menyelesaikan selisih kas",
      "Ekspor untuk pemeriksaan luar",
    ],
  },
  "keuntungan-saya": {
    title: "Keuntungan Saya",
    desc: "Halaman ini bagian dari modul Pembagian Saham — modul khusus yang tidak termasuk paket mana pun.",
    perks: [
      "Hak tiap pemilik dihitung dari lembar saham",
      "Riwayat pembagian per triwulan",
      "Terpisah dari gaji pengelola",
    ],
  },
  "tabel-pemilik": {
    title: "Tabel pemilik",
    desc: "Daftar pemilik, lembar saham, dan haknya adalah bagian dari modul Pembagian Saham.",
    perks: [
      "Total lembar saham selalu 100%",
      "Riwayat perubahan kepemilikan",
      "Tampilan baca-saja untuk pemilik",
    ],
  },
};

/* ------------------------------------------------------------
   HELPER PAKET
------------------------------------------------------------ */
function currentPlan() {
  return PLANS[TENANT.plan] || PLANS.basic;
}

function planRank(key) {
  return key === "lengkap" ? 2 : 1;
}

function moduleOn(name) {
  return !!(TENANT.modules && TENANT.modules[name]);
}

function needOf(routeOrFeature) {
  const f = FEATURES[routeOrFeature];
  return (f && f.need) || ROUTE_PLAN[routeOrFeature] || "basic";
}

function needMet(need) {
  if (!need || need === "basic") return true;
  if (need.indexOf("module:") === 0) return moduleOn(need.slice(7));
  return planRank(TENANT.plan) >= planRank(need);
}

function planAllowsRoute(route) {
  if (typeof S !== "undefined" && S.user && S.user.role === "superadmin") return true;
  return needMet(needOf(route));
}

function planAllowsFeature(key) {
  return needMet(needOf(key));
}

function requiredPlanLabel(routeOrFeature) {
  const need = needOf(routeOrFeature);
  if (need.indexOf("module:") === 0) return "modul khusus";
  const p = PLANS[need];
  return p ? "Paket " + p.name : "Paket Lengkap";
}

function planChipLabel() {
  const p = currentPlan();
  if (TENANT.status === "trial") return "Trial · " + TENANT.trialDaysLeft + " hari";
  return "Paket " + p.name;
}

/* Rute beranda yang benar-benar bisa dibuka peran ini */
function homeRouteFor(role) {
  const base = (typeof HOME !== "undefined" && HOME[role]) || "akun";
  if (role === "superadmin") return base; // superadmin langsung ke dashboard tanpa cek plan
  if (typeof ROUTE_ROLES === "undefined") return base;
  if (planAllowsRoute(base) && (ROUTE_ROLES[base] || []).indexOf(role) !== -1) return base;
  const nav = (typeof ROLE_NAV !== "undefined" && ROLE_NAV[role]) || [];
  for (let i = 0; i < nav.length; i++) {
    const r = nav[i];
    if (planAllowsRoute(r) && (ROUTE_ROLES[r] || []).indexOf(role) !== -1) return r;
  }
  return "akun";
}

/* ------------------------------------------------------------
   KOMPONEN
------------------------------------------------------------ */
function lockedNavBadge() {
  return '<span class="nav-lock" title="Terkunci di paket ini">' + icon("lock", 14) + "</span>";
}

function planBanner(note, target) {
  return (
    '<div class="plan-banner">' +
      '<span class="pb-ico">' + icon("lock", 18) + "</span>" +
      '<div class="pb-main"><div class="pb-title">' + esc(note.title) + "</div>" +
        '<div class="pb-sub">' + note.sub + "</div></div>" +
      '<button class="btn btn-primary btn-sm" data-action="upgrade-feature" data-feature="' + esc(target || "finance_full") + '">' +
        icon("arrowRight", 16) + "Lihat Paket Lengkap</button>" +
    "</div>"
  );
}

function limitedReportBanner() {
  if (planAllowsFeature("export")) return "";
  return planBanner({
    title: "Paket " + currentPlan().name + " · laporan ringkas",
    sub: "Terbuka: bulan berjalan & cetak. Terkunci: periode lain, rekap fee RPQ, dan ekspor data.",
  }, "export");
}

function limitedExpenseBanner(used) {
  const cap = currentPlan().maxExpenses;
  if (cap === Infinity) return "";
  return planBanner({
    title: "Paket " + currentPlan().name + " · " + used + " dari " + cap + " entri pengeluaran",
    sub: "Setelah " + cap + " entri, pencatatan pengeluaran baru terkunci sampai paket dinaikkan.",
  }, "finance_full");
}

function viewLocked(route) {
  const c = LOCK_COPY[route] || {
    title: (NAV_META[route] && NAV_META[route].label) || "Fitur ini",
    desc: "Fitur ini belum termasuk paket langganan Anda.",
    perks: [],
  };
  const need = needOf(route);
  const isModule = need.indexOf("module:") === 0;
  return (
    '<div class="page-head"><div><h1 class="page-title">' + esc(c.title) + "</h1>" +
      '<p class="page-sub">Terkunci · ' + (isModule ? "modul khusus" : requiredPlanLabel(route)) + "</p></div></div>" +
    '<div class="card lock-card">' +
      '<div class="lock-ico">' + icon("lock", 26) + "</div>" +
      "<h3>" + (isModule ? "Modul khusus untuk tenant tertentu" : "Tersedia di Paket " + requiredPlanLabel(route).replace("Paket ", "")) + "</h3>" +
      "<p>" + esc(c.desc) + "</p>" +
      (c.perks.length
        ? '<ul class="lock-perks">' + c.perks.map((p) =>
            "<li>" + icon("check", 16) + "<span>" + esc(p) + "</span></li>").join("") + "</ul>"
        : "") +
      (isModule
        ? '<div class="small muted mb-16">Modul ini tidak termasuk paket Basic maupun Lengkap. Hubungi kami untuk mengaktifkan.</div>' +
          '<button class="btn btn-secondary" data-action="toggle-module" data-module="' + esc(need.slice(7)) + '">' + icon("refresh", 18) + "Aktifkan modul (demo)</button>"
        : '<div class="row gap-8" style="justify-content:center;flex-wrap:wrap">' +
            '<button class="btn btn-primary" data-action="switch-plan" data-plan="lengkap">' + icon("check", 18) + "Coba Paket Lengkap (demo)</button>" +
            '<button class="btn btn-secondary" data-action="switch-plan-open">' + icon("info", 18) + "Bandingkan paket</button>" +
          "</div>") +
      '<div class="small muted mt-16">Kasir & struk tetap jalan di paket apa pun. Data Anda tetap tersimpan — yang berhenti hanya akses fitur, bukan kepemilikan data.</div>' +
    "</div>"
  );
}

function openPlanDialog() {
  const card = (p, current) =>
    '<div class="plan-card' + (current ? " is-current" : "") + '">' +
      (current ? '<span class="plan-flag">Paket aktif</span>' : "") +
      '<div class="plan-name">' + esc(p.name) + "</div>" +
      '<div class="plan-price num">Rp' + fmt.num(p.price) + '<span>/bulan</span></div>' +
      '<div class="small muted">' + esc(p.tagline) + "</div>" +
      '<ul class="plan-list">' + p.includes.map((f) => "<li>" + icon("check", 14) + esc(f) + "</li>").join("") +
        p.excludes.map((f) => '<li class="off">' + icon("close", 14) + esc(f) + "</li>").join("") + "</ul>" +
      (current
        ? '<button class="btn btn-secondary btn-block" disabled>Sedang dipakai</button>'
        : '<button class="btn btn-primary btn-block" data-action="switch-plan" data-plan="' + p.key + '">Pakai ' + esc(p.name) + " (demo)</button>") +
    "</div>";

  openDialog(
    '<div class="dialog wide" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Paket langganan</h3>' +
        '<div class="dh-sub">Demo: ganti paket untuk melihat menu yang terbuka dan terkunci.</div></div>' +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        '<div class="plan-grid">' + card(PLANS.basic, TENANT.plan === "basic") + card(PLANS.lengkap, TENANT.plan === "lengkap") + "</div>" +
        '<div class="kv mt-16"><span class="k">Modul khusus</span><span class="v small">' +
          "Pembagian saham · " + (moduleOn("equity_sharing") ? "aktif" : "tidak aktif") + "</span></div>" +
        '<div class="small muted mt-8">Modul khusus dijual terpisah dan tidak termasuk di kedua paket.</div>' +
      "</div>" +
      '<div class="dialog-foot"><span class="small muted">Harga belum termasuk PPN.</span><div class="spacer"></div>' +
        '<button class="btn btn-secondary" data-action="close-dialog">Tutup</button></div>' +
    "</div>"
  );
}

function openUpgradeDialog(featureKey) {
  const f = FEATURES[featureKey] || { label: "Fitur ini", need: "lengkap" };
  const isModule = f.need.indexOf("module:") === 0;
  openDialog(
    '<div class="dialog confirm" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>' + esc(f.label) + " terkunci</h3>" +
        '<div class="dh-sub">' + (isModule ? "Butuh modul khusus" : esc(requiredPlanLabel(featureKey))) + "</div></div>" +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        '<div class="info-note" style="margin-bottom:12px">' + icon("info", 16) +
          " Fitur ini menghemat waktu rekap, bukan menghentikan penjualan. Kasir & struk tetap jalan di paket apa pun.</div>" +
        '<div class="kv"><span class="k">Paket Anda</span><span class="v">' + esc(currentPlan().name) + "</span></div>" +
        '<div class="kv"><span class="k">Dibutuhkan</span><span class="v">' + esc(requiredPlanLabel(featureKey)) + "</span></div>" +
        (isModule
          ? '<div class="kv"><span class="k">Biaya</span><span class="v">add-on terpisah</span></div>'
          : '<div class="kv"><span class="k">Selisih biaya</span><span class="v num">Rp' + fmt.num(PLANS.lengkap.price - currentPlan().price) + "/bulan</span></div>") +
      "</div>" +
      '<div class="dialog-foot"><button class="btn btn-secondary" data-action="close-dialog">Nanti</button><div class="spacer"></div>' +
        (isModule
          ? '<button class="btn btn-primary" data-action="toggle-module" data-module="' + esc(f.need.slice(7)) + '">' + icon("check", 18) + "Aktifkan (demo)</button>"
          : '<button class="btn btn-primary" data-action="switch-plan-open">' + icon("arrowRight", 18) + "Lihat paket</button>") +
      "</div>" +
    "</div>"
  );
}
