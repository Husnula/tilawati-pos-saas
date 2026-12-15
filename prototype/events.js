/* ============================================================
   Tilawati Store — events.js
   Delegasi event, input, keyboard, boot
   ============================================================ */
"use strict";

/* ------------------------------------------------------------
   UTIL KECIL
------------------------------------------------------------ */
function setRoute(route) {
  S.route = route;
  S.drawer = false;
  closeDialog();
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function toggleDrawer(open) {
  S.drawer = open;
  const sb = $("#sidebar");
  const bd = $("#backdrop");
  if (sb) sb.classList.toggle("open", open);
  if (bd) bd.classList.toggle("show", open);
  document.body.classList.toggle("drawer-open", open);
}

function cartMax(sku) {
  const p = bySku(sku);
  return p && p.stock != null ? p.stock : Infinity;
}

function setCartQty(sku, qty) {
  const it = S.cart.find((x) => x.sku === sku);
  if (!it) return;
  const max = cartMax(sku);
  let q = Math.max(1, Math.floor(Number(qty) || 1));
  if (q > max) {
    q = max;
    toast("Stok terbatas", "Maksimal " + fmt.qty(max) + " untuk produk ini.", "warn");
  }
  it.qty = q;
  refreshKasir();
}

function addToCart(sku) {
  const p = bySku(sku);
  if (!p) return;
  if (p.prices[currentTier()] == null) {
    toast("Harga belum diisi", "Tier " + currentTier().toUpperCase() + " untuk produk ini kosong.", "warn");
    return;
  }
  const it = S.cart.find((x) => x.sku === sku);
  const max = cartMax(sku);
  if (it) {
    if (it.qty >= max) {
      toast("Stok tidak cukup", p.name + " tersisa " + fmt.qty(max) + " " + p.unit + ".", "warn");
      return;
    }
    it.qty++;
  } else {
    if (max <= 0) {
      toast("Stok habis", p.name + " tidak dapat dijual.", "warn");
      return;
    }
    S.cart.push({ sku, qty: 1 });
  }
  refreshKasir();
}

function exportToast(kind) {
  if (!planAllowsFeature("export")) {
    openUpgradeDialog("export");
    return;
  }
  const name = {
    report: "laporan-" + S.report + "-" + S.reportPeriod,
    kas: "buku-kas-" + S.kasPeriod,
    expense: "pengeluaran-" + S.expensePeriod,
    audit: "jejak-audit-202612",
    fee: "rekap-fee-rpq-202612",
    stock: "kartu-stok-" + S.stokSku,
  }[kind] || "ekspor";
  toast("Ekspor disiapkan", name + ".csv (demo) · filter aktif ikut terbawa.", "info");
}

/* ------------------------------------------------------------
   KLIK
------------------------------------------------------------ */
document.addEventListener("click", (ev) => {
  const overlay = ev.target.closest ? ev.target.closest(".overlay") : null;
  const el = ev.target.closest ? ev.target.closest("[data-action]") : null;
  if (!el) {
    if (overlay && ev.target === overlay) closeDialog();
    return;
  }
  const action = el.getAttribute("data-action");
  const sku = el.getAttribute("data-sku");
  const id = el.getAttribute("data-id");
  const role = el.getAttribute("data-role");
  const tab = el.getAttribute("data-tab");
  const route = el.getAttribute("data-route");

  switch (action) {
    /* ---------- login & sesi ---------- */
    case "login-role":
      loginAs(role);
      break;
    case "login-plan":
      TENANT.plan = el.getAttribute("data-plan") || TENANT.plan;
      renderLogin();
      toast("Paket " + currentPlan().name + " dipilih", "Masuk sebagai peran mana pun untuk melihat menu paket ini.", "info");
      break;
    case "switch-plan-open":
      openPlanDialog();
      break;
    case "switch-plan": {
      const next = el.getAttribute("data-plan");
      if (!next || !PLANS[next]) break;
      const from = TENANT.plan;
      TENANT.plan = next;
      S.loginError = null;
      closeDialog();
      render();
      toast(
        "Paket " + PLANS[next].name + " aktif (demo)",
        from === next ? "Paket tidak berubah." : next === "lengkap" ? "Semua menu terbuka." : "Menu di atas paket Basic kini terkunci.",
        "success"
      );
      break;
    }
    case "upgrade-feature":
      openUpgradeDialog(el.getAttribute("data-feature") || "finance_full");
      break;
    case "toggle-module": {
      const m = el.getAttribute("data-module");
      if (!m) break;
      TENANT.modules[m] = !TENANT.modules[m];
      if (!TENANT.modules[m] && S.user && S.user.role === "pemilik") S.route = homeRouteFor("pemilik");
      closeDialog();
      render();
      toast(
        "Modul " + (m === "equity_sharing" ? "pembagian saham" : m) + (TENANT.modules[m] ? " diaktifkan" : " dinonaktifkan"),
        TENANT.modules[m] ? "Menu pemilik saham muncul kembali." : "Menu & peran pemilik saham disembunyikan.",
        "success"
      );
      break;
    }

    /* ---------- platform (superadmin) ---------- */
    case "tenant-open":
      openTenantDialog(el.getAttribute("data-tenant"));
      break;
    case "tenant-impersonate": {
      const t = findTenant(el.getAttribute("data-tenant"));
      if (!t) break;
      enterTenantAsAdmin(t.slug);
      break;
    }
    case "tenant-plan": {
      const t = findTenant(el.getAttribute("data-tenant"));
      const plan = el.getAttribute("data-plan");
      if (!t || !PLANS[plan] || t.plan === plan) break;
      t.plan = plan;
      openTenantDialog(t.slug);
      render();
      toast("Paket diperbarui", t.name + " sekarang memakai Paket " + PLANS[plan].name + " (demo).", "success");
      break;
    }
    case "tenant-status": {
      const t = findTenant(el.getAttribute("data-tenant"));
      const status = el.getAttribute("data-status");
      if (!t || !TENANT_STATUS[status] || t.status === status) break;
      t.status = status;
      openTenantDialog(t.slug);
      render();
      toast("Status diperbarui", t.name + " → " + TENANT_STATUS[status].label + " · " + TENANT_STATUS[status].desc, "success");
      break;
    }
    case "tenant-module": {
      const t = findTenant(el.getAttribute("data-tenant"));
      if (!t) break;
      t.modules = Object.assign({ equity_sharing: false }, t.modules);
      t.modules.equity_sharing = !t.modules.equity_sharing;
      openTenantDialog(t.slug);
      render();
      toast(
        "Modul pembagian saham " + (t.modules.equity_sharing ? "diaktifkan" : "dinonaktifkan"),
        t.name + " · add-on " + fmt.rp(ADDON_EQUITY_PRICE) + "/bln (demo).",
        "success"
      );
      break;
    }
    case "tenant-filter":
      S.tenantFilter = el.getAttribute("data-filter") || "all";
      render();
      break;
    case "tenant-new-open":
      openNewTenantDialog();
      break;
    case "tenant-create":
      createTenantFromDialog();
      break;
    case "invoice-paid": {
      const no = el.getAttribute("data-invoice");
      const inv = SAAS_INVOICES.find((i) => i.no === no);
      if (!inv || inv.status === "paid") break;
      inv.status = "paid";
      inv.paidAt = "2026-12-15";
      render();
      toast("Tagihan ditandai lunas", inv.no + " · " + fmt.rp(inv.amount) + " (demo).", "success");
      break;
    }
    case "back-to-platform":
      S.impersonating = null;
      loginAs("superadmin");
      break;
    case "logout":
      logout();
      break;
    case "switch-role-open":
      openRoleSwitch();
      break;
    case "switch-role":
      loginAs(role);
      break;
    case "close-dialog":
      closeDialog();
      break;
    case "dismiss-toast": {
      const t = el.closest(".toast");
      if (t && t.parentNode) t.parentNode.removeChild(t);
      break;
    }
    case "noop":
      break;

    /* ---------- navigasi ---------- */
    case "navigate":
      setRoute(route);
      break;
    case "open-drawer":
      toggleDrawer(true);
      break;
    case "close-drawer":
      toggleDrawer(false);
      break;
    case "goto-stok":
      S.stokTab = "kartu";
      setRoute("stok");
      break;

    /* ---------- kasir ---------- */
    case "add-cart":
      addToCart(sku);
      break;
    case "inc-qty": {
      const it = S.cart.find((x) => x.sku === sku);
      if (it) addToCart(sku);
      break;
    }
    case "dec-qty": {
      const it = S.cart.find((x) => x.sku === sku);
      if (!it) break;
      if (it.qty <= 1) {
        S.cart = S.cart.filter((x) => x.sku !== sku);
        refreshKasir();
      } else {
        it.qty--;
        refreshKasir();
      }
      break;
    }
    case "remove-line":
      S.cart = S.cart.filter((x) => x.sku !== sku);
      refreshKasir();
      break;
    case "clear-cart":
      if (!S.cart.length) break;
      S.cart = [];
      refreshKasir();
      toast("Keranjang dikosongkan", "Semua baris dihapus dari transaksi ini.", "info");
      break;
    case "new-order":
      S.cart = [];
      S.customerId = "c-umum";
      refreshKasir();
      toast("Nota baru", "Keranjang baru dengan pembeli umum.", "info");
      break;
    case "hold-cart":
      toast("Transaksi ditahan", S.cart.length + " baris disimpan sebagai draf (demo).", "info");
      break;
    case "open-customer":
      if (id) openCustomer(id);
      else {
        S.picker = { q: "", tab: currentCustomer().type };
        renderPicker();
      }
      break;
    case "picker-tab":
      if (S.picker) {
        S.picker.tab = tab;
        renderPicker();
      }
      break;
    case "pick-customer":
      if (id) {
        S.customerId = id;
        S.picker = null;
        closeDialog();
        render();
        toast("Pelanggan dipilih", byCustomer(id).name + " · tier " + currentTier().toUpperCase(), "success");
      }
      break;
    case "open-payment":
      openPaymentDialog();
      break;
    case "pay-method":
      S.pay.method = el.getAttribute("data-method");
      S.pay.error = null;
      renderPaymentDialog();
      break;
    case "confirm-payment":
      confirmPayment();
      break;
    case "print-invoice":
      printInvoiceById(id, "a4");
      break;
    case "print-thermal":
      printInvoiceById(id, "thermal");
      break;
    case "wa-invoice":
      waInvoice(id);
      break;

    /* ---------- produk ---------- */
    case "open-product":
      openProduct(sku);
      break;
    case "save-product":
      saveProduct(sku);
      break;
    case "new-product":
      openNewProduct();
      break;
    case "create-product":
      createProduct();
      break;
    case "toggle-product":
      toggleProduct(sku);
      break;
    case "price-history":
      priceHistory(sku);
      break;
    case "import-products":
      if (!planAllowsFeature("import")) {
        openUpgradeDialog("import");
        break;
      }
      importProducts();
      break;

    /* ---------- stok ---------- */
    case "stok-tab":
      S.stokTab = tab;
      render();
      break;
    case "go-receipt":
      S.stokTab = "penerimaan";
      render();
      openReceiptForm();
      break;
    case "new-receipt":
      openReceiptForm();
      break;
    case "post-receipt":
      postReceipt();
      break;
    case "print-receipt":
      toast("Bukti penerimaan", "Dokumen " + PENERIMAAN.number + " siap dicetak (demo).", "info");
      break;
    case "print-stock":
      toast("Kartu stok", "Gunakan cetak browser; filter aktif ikut terbawa (demo).", "info");
      break;
    case "export-stock":
      exportToast("stock");
      break;
    case "post-opname":
      postOpname();
      break;

    /* ---------- pelanggan ---------- */
    case "pelanggan-tab":
      S.pelangganTab = tab;
      render();
      break;
    case "new-customer":
      openNewCustomer();
      break;
    case "create-customer":
      createCustomer();
      break;
    case "edit-customer":
      openCustomer(id, true);
      break;
    case "save-customer":
      saveCustomer(id);
      break;
    case "settle-fee":
      settleFee(el.getAttribute("data-kec"));
      break;
    case "export-fee":
      exportToast("fee");
      break;

    /* ---------- laporan & nota ---------- */
    case "report":
      S.report = el.getAttribute("data-report");
      render();
      break;
    case "export-report":
      exportToast("report");
      break;
    case "open-invoice":
      openInvoice(id);
      break;
    case "void-invoice":
      openVoidInvoice(id);
      break;
    case "confirm-void":
      confirmVoid(id);
      break;

    /* ---------- keuangan ---------- */
    case "new-expense":
      openExpenseForm();
      break;
    case "post-expense":
      postExpense();
      break;
    case "void-expense":
      openVoidExpense(id);
      break;
    case "confirm-void-expense":
      confirmVoidExpense(id);
      break;
    case "export-expense":
      exportToast("expense");
      break;
    case "export-kas":
      exportToast("kas");
      break;
    case "pay-distribution":
      openPayDistribution();
      break;
    case "confirm-pay-distribution":
      confirmPayDistribution();
      break;
    case "close-period":
      openClosePeriod();
      break;
    case "confirm-close-period":
      confirmClosePeriod();
      break;
    case "print-profit":
      printProfit();
      break;

    /* ---------- pengaturan ---------- */
    case "pengaturan-tab":
      S.pengaturanTab = tab;
      render();
      break;
    case "save-profile":
      saveProfile();
      break;
    case "new-bank":
      openNewBank();
      break;
    case "create-bank":
      createBank();
      break;
    case "toggle-bank":
      toggleBank(el.getAttribute("data-bank"));
      break;
    case "new-discount":
      openDiscountForm();
      break;
    case "edit-discount":
      openDiscountForm(id);
      break;
    case "save-discount":
      saveDiscount(id);
      break;
    case "toggle-discount":
      toggleDiscount(id);
      break;
    case "delete-discount":
      deleteDiscount(id);
      break;
    case "new-rpq":
      openRpqForm();
      break;
    case "edit-rpq":
      openRpqForm(id);
      break;
    case "save-rpq":
      saveRpq(id);
      break;
    case "toggle-rpq":
      toggleRpq(id);
      break;
    case "delete-rpq":
      deleteRpq(id);
      break;
    case "new-user":
      openNewUser();
      break;
    case "create-user":
      createUser();
      break;
    case "reset-password":
      toast("Tautan reset dibuat", "Tautan sekali pakai dikirim ke " + (el.getAttribute("data-user") || "pengguna") + ".", "success");
      break;
    case "save-pref":
      savePrefs();
      break;
    case "reset-demo":
      window.location.reload();
      break;
    case "export-audit":
      exportToast("audit");
      break;
    case "toast-demo":
      toast(el.getAttribute("data-title") || "Aksi demo", "Prototipe ini tidak menjalankan aksi tersebut.", "info");
      break;
    default:
      break;
  }
});

/* ------------------------------------------------------------
   INPUT (tanpa render ulang seluruh halaman)
------------------------------------------------------------ */
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (!t || !t.id && !t.getAttribute) return;

  if (t.id === "scanInput") {
    S.catalogQuery = t.value;
    const list = $("#catalogList");
    if (list) list.innerHTML = catalogHTML();
    return;
  }
  if (t.id === "produkSearch") {
    S.produkQuery = t.value;
    const wrap = $("#produkTableWrap");
    if (wrap) wrap.innerHTML = produkTableHTML();
    return;
  }
  if (t.id === "pelangganSearch") {
    S.pelangganQuery = t.value;
    const wrap = $("#pelangganTableWrap");
    if (wrap) wrap.innerHTML = pelangganTableHTML(S.pelangganTab || "lembaga");
    return;
  }
  if (t.id === "pickSearch") {
    if (!S.picker) return;
    S.picker.q = t.value;
    const box = $("#pickList");
    const rows = pickerRowsHTML();
    if (box) box.innerHTML = rows || '<div class="empty">' + icon("users", 22) + "<p>Tidak ada pelanggan yang cocok.</p></div>";
    return;
  }
  if (t.id === "expenseSearch") {
    S.expenseQ = t.value;
    const wrap = $("#expenseTableWrap");
    if (wrap) wrap.innerHTML = expenseTableHTML(expenseList(), S.user.role === "admin");
    return;
  }
  if (t.id === "auditSearch") {
    S.auditQuery = t.value;
    const wrap = $("#auditTableWrap");
    if (wrap) wrap.innerHTML = auditTableHTML();
    return;
  }
  if (t.id === "tenantSearch") {
    S.tenantQuery = t.value;
    const wrap = $("#tenantTableWrap");
    if (wrap) wrap.innerHTML = tenantTableHTML();
    return;
  }
  if (t.id === "cashInput") {
    const cash = Number(String(t.value).replace(/[^\d]/g, "")) || 0;
    if (!S.pay) return;
    S.pay.cash = cash;
    const total = cartTotals().total;
    const chg = $("#changeVal");
    if (chg) chg.textContent = fmt.rp(Math.max(0, cash - total));
    const confirm = $('[data-action="confirm-payment"]');
    if (confirm) confirm.disabled = cash < total;
    return;
  }
});

document.addEventListener("change", (ev) => {
  const t = ev.target;
  const qtySku = t.getAttribute ? t.getAttribute("data-qty-sku") : null;
  if (qtySku) {
    setCartQty(qtySku, String(t.value).replace(/[^\d]/g, ""));
    return;
  }
  if (t.id === "catFilter") {
    S.catalogCat = t.value;
    const list = $("#catalogList");
    if (list) list.innerHTML = catalogHTML();
    return;
  }
  if (t.id === "produkCat") {
    S.produkKategori = t.value;
    const wrap = $("#produkTableWrap");
    if (wrap) wrap.innerHTML = produkTableHTML();
    return;
  }
  if (t.id === "stokProduct") {
    S.stokSku = t.value;
    render();
    return;
  }
  if (t.id === "reportStokProduct") {
    S.stokSku = t.value;
    render();
    return;
  }
  if (t.id === "reportPeriod") {
    S.reportPeriod = t.value;
    render();
    return;
  }
  if (t.id === "expensePeriod") {
    S.expensePeriod = t.value;
    render();
    return;
  }
  if (t.id === "expenseCatFilter") {
    S.expenseCat = t.value;
    render();
    return;
  }
  if (t.id === "expenseStatusFilter") {
    S.expenseStatus = t.value;
    render();
    return;
  }
  if (t.id === "kasPeriod") {
    S.kasPeriod = t.value;
    render();
    return;
  }
  if (t.id === "auditUser") {
    S.auditUser = t.value;
    render();
    return;
  }
  if (t.id === "payAccount" && S.pay) {
    S.pay.account = t.value;
    S.pay.error = null;
    return;
  }
  if (t.id === "cashInput") {
    const cash = Number(String(t.value).replace(/[^\d]/g, "")) || 0;
    t.value = fmt.num(cash);
    if (S.pay) S.pay.cash = cash;
    return;
  }
});

/* ------------------------------------------------------------
   FORM & KEYBOARD
------------------------------------------------------------ */
document.addEventListener("submit", (ev) => {
  if (ev.target && ev.target.id === "loginForm") {
    ev.preventDefault();
    handleLoginSubmit(ev);
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") {
    if ($("#dialog-root").children.length) {
      closeDialog();
      return;
    }
    if (S.drawer) toggleDrawer(false);
    return;
  }
  if (ev.key === "F8" && S.user && S.route === "kasir") {
    ev.preventDefault();
    const t = cartTotals();
    if (t.lines.length && !t.lines.some((l) => l.calc.error)) openPaymentDialog();
    return;
  }
  if (ev.key === "Enter" && ev.target && ev.target.getAttribute && ev.target.getAttribute("data-qty-sku")) {
    ev.target.blur();
  }
});

/* ------------------------------------------------------------
   PREFS
------------------------------------------------------------ */
function savePrefs() {
  if (S.user.role !== "admin") return;
  PREF.autoPrint = !!($("#prefPrint") || {}).checked;
  PREF.lowStockAlert = !!($("#prefLow") || {}).checked;
  PREF.requireRef = !!($("#prefRef") || {}).checked;
  const fee = Number(String((($("#prefFee") || {}).value || "")).replace(/[^\d]/g, ""));
  if (fee > 0) PREF.feeRate = fee;
  logAudit("Bagus", "settings.updated", "memperbarui preferensi operasional");
  render();
  toast("Preferensi disimpan", "Berlaku untuk transaksi berikutnya.", "success");
}

/* ------------------------------------------------------------
   BOOT
------------------------------------------------------------ */
render();
