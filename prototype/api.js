/* ============================================================
   Tilawati Store — api.js
   Jembatan opsional ke backend Node.js (Neon Postgres).

   • Dibuka lewat server (http/https): identitas tenant, paket,
     dan status langganan diambil dari GET /api/tenant/:slug,
     lalu topbar menampilkan lencana "Live DB".
   • Dibuka langsung (file://) atau server mati: diam saja,
     prototipe tetap jalan penuh dengan data demo lokal.
   ============================================================ */
"use strict";

(function () {
  const SLUG = (typeof TENANT !== "undefined" && TENANT.slug) || "al-hikmah";
  if (typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return;
  if (typeof fetch !== "function") return;

  async function fetchJson(url, timeoutMs, opts) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs || 2500);
    try {
      const res = await fetch(url, Object.assign({
        signal: ctrl.signal,
        headers: { accept: "application/json", "content-type": "application/json" },
      }, opts || {}));
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  window.API = {
    isConnected: function () { return Boolean(window.LIVE && window.LIVE.connected); },
    request: function (method, path, body) {
      if (!window.LIVE || !window.LIVE.connected) return Promise.resolve(null);
      const url = "/api/tenant/" + encodeURIComponent(SLUG) + path;
      return fetchJson(url, 4000, {
        method: method,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }).catch(function (err) {
        console.warn("[API] gagal sinkron ke Neon:", method, path, err.message);
        return null;
      });
    },
  };

  async function hydrate() {
    const data = await fetchJson("/api/tenant/" + encodeURIComponent(SLUG));
    const t = data && data.tenant;
    if (!t) return;

    // Patch identitas & paket dari database.
    TENANT.name = t.name || TENANT.name;
    TENANT.city = t.city || TENANT.city;
    if (t.plan && PLANS[t.plan]) TENANT.plan = t.plan;
    if (t.status) TENANT.status = t.status;
    TENANT.modules = Object.assign({}, TENANT.modules, t.modules || {});

    if (Array.isArray(data.discounts) && data.discounts.length && typeof DISCOUNT_RULES !== "undefined") {
      DISCOUNT_RULES.splice(0, DISCOUNT_RULES.length, ...data.discounts.map((d) => ({
        id: d.id, name: d.name, minQty: d.min_qty, type: d.kind, value: d.value, active: d.is_active !== false,
      })));
    }
    if (Array.isArray(data.rpqs) && data.rpqs.length && typeof RPQS !== "undefined") {
      RPQS.splice(0, RPQS.length, ...data.rpqs.map((r) => ({
        id: r.id, name: r.name, kecamatan: r.district, contact: r.contact || "", phone: r.phone || "",
        feeRate: Number(r.fee_rate) || 0, active: r.is_active !== false,
      })));
    }

    window.LIVE = {
      connected: true,
      tenant: t,
      banks: data.banks || [],
      users: data.users || [],
      discounts: data.discounts || [],
      rpqs: data.rpqs || [],
      subscriptions: data.subscriptions || [],
      stats: data.stats || null,
      loadedAt: new Date().toISOString(),
    };

    // Lencana kecil di topbar (dipasang sekali, ikut setiap render).
    const originalTopbar = topbarHTML;
    topbarHTML = function () {
      const badge =
        '<span class="chip chip-live" title="Terhubung ke Neon Postgres · ' + esc(t.slug) + '">' +
        icon("checkCircle", 16) + "Live DB</span>";
      return originalTopbar().replace('<div class="topbar-actions">', '<div class="topbar-actions">' + badge);
    };

    // Render ulang hanya bila pengguna sudah masuk, supaya layar login tidak terganggu.
    if (typeof S !== "undefined" && S.user && typeof render === "function") render();

    // Unduh status untuk console (memudahkan pengecekan).
    console.info("[Tilawati Store] data live dari Neon:", t.name, "· paket", t.plan, "·", data.stats);
  }

  hydrate().catch(function (err) {
    console.info("[Tilawati Store] backend tidak tersedia, memakai data demo lokal:", err.message);
  });
})();
