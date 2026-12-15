/* ============================================================
   Tilawati Store — ui.js
   State, kerangka aplikasi, login, navigasi, dialog, router
   ============================================================ */
"use strict";

const S = {
  user: null,
  route: "dashboard",
  drawer: false,
  catalogQuery: "",
  cart: [],
  customerId: "c-umum",
  pay: null,
  picker: null,
  report: "penjualan",
  stokTab: "kartu",
  stokSku: "TLW-001",
  pelangganTab: "lembaga",
  produkQuery: "",
  produkKategori: "Semua",
  pengeluaranFilter: "semua",
  pengaturanTab: "profil",
  periodCode: "2026-Q4",
  loginError: null,
  lastInvoice: null,
  tenantQuery: "",
  tenantFilter: "all",
  impersonating: null,
};

/* ------------------------------------------------------------
   AKSES
------------------------------------------------------------ */
function canAccess(route) {
  const roles = ROUTE_ROLES[route];
  return !!roles && !!S.user && roles.indexOf(S.user.role) !== -1;
}

function navItemsFor(role) {
  return ROLE_NAV[role] || [];
}

/* ------------------------------------------------------------
   RENDER UTAMA
------------------------------------------------------------ */
function render() {
  if (!S.user) {
    renderLogin();
    return;
  }
  const isSuperadmin = S.user && S.user.role === "superadmin";
  const home = homeRouteFor(S.user.role);
  if (S.route !== "dashboard" && S.route !== "kasir") {
    if (!isSuperadmin && !canAccess(S.route)) {
      S.route = home;
    }
  }
  if (!isSuperadmin && !canAccess(S.route) && S.route !== "kasir") {
    S.route = home;
  }
  const app = $("#app");
  app.innerHTML = shellHTML();
  document.body.classList.toggle("drawer-open", S.drawer);
  bindAfterRender();
}

function renderLogin() {
  $("#app").innerHTML =
    '<div class="login">' +
      '<div class="login-brand">' +
        '<div class="login-brand-inner">' +
          '<div class="login-logo-row">' +
            '<div class="logo-tile"><img src="assets/logo.png" alt="Logo" /></div>' +
            '<div class="brand-wordmark">Tilawati<span>Store</span></div>' +
          "</div>" +
          '<p class="login-eyebrow">' + esc(TENANT.name) + "</p>" +
          '<h1 class="login-title">Penjualan tertib.<br>Stok akurat.<br><em>Laba terlihat.</em></h1>' +
          '<p class="login-lead">Satu transaksi kasir menghasilkan nota, stok, kas, dan laba — tanpa rekap ulang di Excel.</p>' +
          '<div class="login-pillars"><span>Kasir</span><span>Stok</span><span>Laporan</span><span>Multi cabang</span></div>' +
        "</div>" +
        '<div class="login-foot">Langganan bulanan · mulai Rp49.000 · berhenti kapan saja</div>' +
      "</div>" +
      '<div class="login-form-wrap">' +
        '<div class="login-form">' +
          '<div class="login-form-logo"><div class="logo-tile" style="background:var(--ink)"><img src="assets/logo.png" alt="" /></div><div class="brand-wordmark" style="color:var(--ink)">Tilawati<span style="color:var(--primary-strong)">Store</span></div></div>' +
          "<h2>Masuk ke Tilawati Store</h2>" +
          '<p class="sub">' + esc(TENANT.name) + " · v1.3</p>" +
          '<div id="loginError" class="login-error" style="display:' + (S.loginError ? "flex" : "none") + '">' + icon("warning", 18) + "<span>" + esc(S.loginError || "") + "</span></div>" +
          '<form id="loginForm" novalidate>' +
            '<div class="field"><label class="field-label" for="loginEmail">Email</label>' +
              '<input class="input" id="loginEmail" type="email" placeholder="nama@domain.id" autocomplete="username" required /></div>' +
            '<div class="field"><label class="field-label" for="loginPass">Kata sandi</label>' +
              '<input class="input" id="loginPass" type="password" placeholder="Masukkan kata sandi" autocomplete="current-password" required /></div>' +
            '<button class="btn btn-primary btn-block btn-lg" type="submit">Masuk</button>' +
          "</form>" +
        "</div>" +
      "</div>" +
    "</div>";
}

function roleIcon(role) {
  return {
    kasir: "register",
    admin: "gear",
    pengurus: "chart",
    pemilik: "pie",
    superadmin: "shield",
    vendor: "shield",
  }[role] || "user";
}

/* ------------------------------------------------------------
   KERANGKA
------------------------------------------------------------ */
function shellHTML() {
  return (
    '<div class="app">' +
      sidebarHTML() +
      '<div class="backdrop' + (S.drawer ? " show" : "") + '" id="backdrop" data-action="close-drawer"></div>' +
      '<div class="main">' +
        mobileHeaderHTML() +
        topbarHTML() +
        '<div class="content" id="content">' + routeView() + "</div>" +
      "</div>" +
    "</div>" +
    bottomNavHTML()
  );
}

function sidebarHTML() {
  return (
    '<aside class="sidebar' + (S.drawer ? " open" : "") + '" id="sidebar">' +
      '<div class="brand">' +
        '<div class="logo-tile"><img src="assets/logo.png" alt="Logo" /></div>' +
        '<div class="brand-text"><div class="bt-name">Tilawati <span>Store</span></div><div class="bt-sub">' + (S.user.role === "superadmin" ? "Platform SaaS" : esc(TENANT.name)) + "</div></div>" +
      "</div>" +
      '<nav class="nav">' + navHTML() + "</nav>" +
      '<div class="side-foot">' +
        '<div class="avatar">' + esc(S.user.initials) + "</div>" +
        '<div class="who"><div class="nm">' + esc(S.user.name) + '</div><div class="rl">' + esc(ROLE_LABEL[S.user.role]) + "</div></div>" +
        '<button class="icon-btn" data-action="logout" aria-label="Keluar" title="Keluar">' + icon("logout", 18) + "</button>" +
      "</div>" +
    "</aside>"
  );
}

function navHTML() {
  const items = navItemsFor(S.user.role);
  let html = "";
  items.forEach((key) => {
    if (key === "keuangan") {
      const kids = ["pengeluaran", "bukukas", "keuntungan"].filter((k) => canAccess(k) || S.user.role === "pengurus");
      if (!kids.length) return;
      html += '<div class="nav-sep"></div><div class="nav-group-label">Keuangan</div>';
      kids.forEach((k) => {
        html += navItemHTML(k, true);
      });
      return;
    }
    html += navItemHTML(key, false);
  });
  return html;
}

function navItemHTML(key, sub) {
  const m = NAV_META[key];
  if (!m) return "";
  const active = S.route === key;
  const locked = !planAllowsRoute(key);
  return (
    '<button class="nav-item' + (active ? " active" : "") + (locked ? " is-locked" : "") + '" data-action="navigate" data-route="' + key + '" title="' + esc(m.label + (locked ? " · " + requiredPlanLabel(key) : "")) + '">' +
      icon(m.icon, 20) +
      '<span class="nav-label">' + esc(m.label) + "</span>" +
      (locked ? lockedNavBadge() : "") +
    "</button>"
  );
}

function topbarHTML() {
  return (
    '<header class="topbar">' +
      '<div class="crumbs">' + icon("grid", 16) + '<span class="muted">' + (S.user.role === "superadmin" ? "Semua tenant" : esc(TENANT.name)) + '</span>' + icon("chevronRight", 16) + '<span class="here">' + esc(crumbLabel()) + "</span></div>" +
      '<div class="topbar-spacer"></div>' +
      '<div class="topbar-actions">' +
        platformOrPlanChip() +
        '<span class="chip" data-action="noop" title="Periode aktif">' + icon("calendar", 16) + "Des 2026</span>" +
        '<button class="chip role-chip-top" data-action="switch-role-open" title="Ganti peran (demo)">' + icon(roleIcon(S.user.role), 16) + esc(ROLE_LABEL[S.user.role]) + icon("chevronDown", 16) + "</button>" +
      "</div>" +
    "</header>"
  );
}

/* Superadmin tidak punya paket langganan — tampilkan pintasan ke daftar tenant. */
function platformOrPlanChip() {
  if (S.user.role === "superadmin") {
    return (
      '<button class="chip chip-super" data-action="navigate" data-route="tenant" title="Kelola tenant">' +
        icon("shield", 16) + "Superadmin · " + TENANTS.length + " tenant" + icon("chevronRight", 16) +
      "</button>"
    );
  }
  return (
    '<button class="chip plan-chip" data-action="switch-plan-open" title="Paket langganan">' +
      icon(planAllowsFeature("export") ? "checkCircle" : "lock", 16) + esc(planChipLabel()) + icon("chevronDown", 16) +
    "</button>"
  );
}

function mobileHeaderHTML() {
  return (
    '<header class="mobile-header">' +
      '<button class="mh-menu" data-action="open-drawer" aria-label="Buka menu">' + icon("menu", 22) + "</button>" +
      '<div class="mh-logo"><img src="assets/logo.png" alt="" /></div>' +
      '<div class="mh-title">' + (S.user.role === "superadmin" ? "Platform" : esc(TENANT.name)) + '<div class="mh-sub">' + esc(crumbLabel()) + "</div></div>" +
      '<button class="mh-role" data-action="switch-role-open">' + esc(ROLE_LABEL[S.user.role]) + "</button>" +
    "</header>"
  );
}

function bottomNavHTML() {
  const keys = BOTTOM[S.user.role] || [];
  const items = keys.map((key) => {
    const m = NAV_META[key] || NAV_META.akun;
    const active = S.route === key;
    return (
      '<button class="bottomnav-item' + (active ? " active" : "") + '" data-action="navigate" data-route="' + key + '">' +
        icon(m.icon, 22) + "<span>" + esc(m.label.split(" ")[0]) + "</span>" +
      "</button>"
    );
  }).join("");
  return '<nav class="bottomnav" aria-label="Navigasi utama">' + items + "</nav>";
}

function crumbLabel() {
  const map = {
    dashboard: "Dashboard",
    kasir: "Kasir",
    produk: "Produk & harga",
    stok: "Stok",
    pelanggan: "Pelanggan & RPQ",
    pengeluaran: "Keuangan / Pengeluaran",
    bukukas: "Keuangan / Buku kas",
    keuntungan: "Keuangan / Keuntungan",
    laporan: "Laporan",
    pengaturan: "Pengaturan",
    audit: "Jejak audit",
    "keuntungan-saya": "Keuntungan Saya",
    "tabel-pemilik": "Tabel Pemilik",
    akun: "Akun",
    platform: "Ringkasan platform",
    tenant: "Tenant",
    tagihan: "Tagihan & langganan",
    paket: "Paket & harga",
    "audit-platform": "Jejak platform",
  };
  return map[S.route] || "Dashboard";
}

/* ------------------------------------------------------------
   ROUTER
------------------------------------------------------------ */
function routeView() {
  if (!planAllowsRoute(S.route)) return viewLocked(S.route);
  const body = platformRouteView();
  return (S.impersonating ? impersonationBanner() : "") + body;
}

function platformRouteView() {
  switch (S.route) {
    case "dashboard": return viewDashboard();
    case "kasir": return viewKasir();
    case "produk": return viewProduk();
    case "stok": return viewStok();
    case "pelanggan": return viewPelanggan();
    case "laporan": return viewLaporan();
    case "pengeluaran": return viewPengeluaran();
    case "bukukas": return viewBukukas();
    case "keuntungan": return viewKeuntungan();
    case "pengaturan": return viewPengaturan();
    case "audit": return viewAudit();
    case "keuntungan-saya": return viewKeuntunganSaya();
    case "tabel-pemilik": return viewTabelPemilik();
    case "akun": return viewAkun();
    case "platform": return viewPlatform();
    case "tenant": return viewTenants();
    case "tagihan": return viewTagihan();
    case "paket": return viewPaketAdmin();
    case "audit-platform": return viewAuditPlatform();
    default: return viewDashboard();
  }
}

function view403() {
  return (
    '<div class="empty" style="padding:80px 24px">' +
      '<div class="empty-ico">' + icon("lock", 24) + "</div>" +
      "<h4>Anda tidak memiliki akses ke halaman ini</h4>" +
      "<p>Peran <strong>" + esc(ROLE_LABEL[S.user.role]) + "</strong> tidak dapat membuka halaman yang diminta. Hubungi Admin jika Anda memerlukan akses.</p>" +
      '<button class="btn btn-primary" data-action="navigate" data-route="' + homeRouteFor(S.user.role) + '">Kembali ke ' + esc(NAV_META[homeRouteFor(S.user.role)].label) + "</button>" +
    "</div>"
  );
}

function bindAfterRender() {
  // tidak ada binding per-elemen; event memakai delegasi
  if (S.route === "kasir" && window.innerWidth >= 1024) {
    const el = $("#scanInput");
    if (el && !S.catalogQuery) {
      // fokus ringan tanpa mengganggu
    }
  }
}

/* ------------------------------------------------------------
   DIALOG, TOAST
------------------------------------------------------------ */
function openDialog(html) {
  $("#dialog-root").innerHTML = '<div class="overlay" data-overlay="1">' + html + "</div>";
  document.body.style.overflow = "hidden";
}

function closeDialog() {
  $("#dialog-root").innerHTML = "";
  document.body.style.overflow = "";
}

function dialogShell(title, sub, body, foot, opts) {
  const o = opts || {};
  const cls = o.cls || "";
  return (
    '<div class="dialog ' + cls + '" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>' + title + "</h3>" + (sub ? '<div class="dh-sub">' + sub + "</div>" : "") + "</div>" +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' + body + "</div>" +
      '<div class="dialog-foot">' + foot + "</div>" +
    "</div>"
  );
}

let __toastTimer = 0;
function clearToasts() {
  const r = $("#toast-root");
  if (r) r.innerHTML = "";
}

function toast(title, desc, kind) {
  const k = kind || "success";
  const ic = { success: "checkCircle", error: "xCircle", warn: "warning", info: "info" }[k] || "info";
  const root = $("#toast-root");
  const el = document.createElement("div");
  el.className = "toast " + k;
  el.setAttribute("role", k === "error" ? "alert" : "status");
  el.innerHTML =
    '<span class="t-ico">' + icon(ic, 20) + "</span>" +
    '<div><div class="t-title">' + esc(title) + "</div>" + (desc ? '<div class="t-desc">' + esc(desc) + "</div>" : "") + "</div>" +
    '<button class="t-close" data-action="dismiss-toast" aria-label="Tutup">' + icon("close", 16) + "</button>";
  root.appendChild(el);
  while (root.children.length > 3) root.removeChild(root.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
}

/* ------------------------------------------------------------
   GANTI PERAN (DEMO)
------------------------------------------------------------ */
function openRoleSwitch() {
  const rows = visibleRoles().map((role) => {
    const m = ROLE_META[role];
    return (
      '<button class="pick-row' + (S.user.role === role ? " selected" : "") + '" data-action="switch-role" data-role="' + role + '">' +
        '<span class="pr-ico">' + icon(roleIcon(role), 18) + "</span>" +
        '<span class="pr-main"><span class="pr-name">' + esc(ROLE_LABEL[role]) + " · " + esc(m.name) + "</span>" +
        '<span class="pr-sub">' + esc(m.desc) + " · " + esc(m.email) + "</span></span>" +
        (S.user.role === role ? '<span class="badge badge-lunas">' + icon("check", 12) + " Aktif</span>" : icon("chevronRight", 16)) +
      "</button>"
    );
  }).join("");
  openDialog(
    '<div class="dialog confirm" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Ganti peran</h3><div class="dh-sub">Pilih peran untuk melihat tampilan & hak aksesnya.</div></div>' +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' + rows + "</div>" +
    "</div>"
  );
}

/* ------------------------------------------------------------
   LOGIN / LOGOUT
------------------------------------------------------------ */
function loginAs(role) {
  S.user = { ...USERS[role] };
  if (role === "superadmin") S.impersonating = null;
  S.loginError = null;
  S.route = homeRouteFor(role);
  S.drawer = false;
  S.catalogQuery = "";
  S.cart = [];
  S.customerId = "c-umum";
  S.pay = null;
  S.picker = null;
  S.lastInvoice = null;
  closeDialog();
  clearToasts();
  render();
  toast("Masuk sebagai " + ROLE_LABEL[role], "Selamat datang, " + USERS[role].name + ".", "success");
}

function logout() {
  S.user = null;
  S.impersonating = null;
  S.route = "dashboard";
  S.drawer = false;
  S.cart = [];
  closeDialog();
  clearToasts();
  render();
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = (($("#loginEmail") || {}).value || "").trim().toLowerCase();
  const pass = ($("#loginPass") || {}).value || "";
  const found = DEMO_ACCOUNTS.find((r) => {
    const u = USERS[r];
    return u && u.email.toLowerCase() === email && (!u.password || u.password === pass);
  });
  if (!found) {
    S.loginError = "Email atau kata sandi tidak sesuai.";
    renderLogin();
    return;
  }
  if (found === "pemilik" && !moduleOn("equity_sharing")) {
    S.loginError = "Akun Pemilik Saham hanya ada bila modul Pembagian Saham aktif.";
    renderLogin();
    return;
  }
  loginAs(found);
}
