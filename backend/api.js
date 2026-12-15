/* ============================================================
   Tilawati Store — backend/api.js
   REST API minimal di atas Neon Postgres.
   Tanpa framework: cukup node:http + pg.
   ============================================================ */
"use strict";

const { query, tx } = require("./db");

/* ------------------------------------------------------------
   KATALOG PAKET (sumber tunggal di server; frontend punya salinan)
------------------------------------------------------------ */
const PLANS = {
  basic: {
    key: "basic", name: "Basic", price: 49000, tagline: "Operasional toko sehari-hari",
    maxUsers: 2, maxBanks: 2, maxExpenses: 20,
    features: ["kasir", "produk", "stok", "pelanggan", "pengeluaran", "laporan_bulan_ini"],
  },
  lengkap: {
    key: "lengkap", name: "Lengkap", price: 99000, tagline: "Untuk toko yang perlu pembukuan",
    maxUsers: 6, maxBanks: 99, maxExpenses: null,
    features: ["kasir", "produk", "stok", "pelanggan", "pengeluaran", "bukukas", "laporan", "export", "audit", "import"],
  },
};

class ApiError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

/* ------------------------------------------------------------
   ROUTER SEDERHANA
------------------------------------------------------------ */
const routes = [];
function route(method, pattern, handler) {
  const parts = pattern.split("/").filter(Boolean);
  routes.push({ method, parts, handler });
}
function match(pattern, pathname) {
  const actual = pathname.split("/").filter(Boolean);
  if (actual.length !== pattern.length) return null;
  const params = {};
  for (let i = 0; i < pattern.length; i++) {
    const p = pattern[i];
    if (p.startsWith(":")) params[p.slice(1)] = decodeURIComponent(actual[i]);
    else if (p !== actual[i]) return null;
  }
  return params;
}

/* ------------------------------------------------------------
   HELPER
------------------------------------------------------------ */
function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
  });
  res.end(payload);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) throw new ApiError(413, "Body terlalu besar (maks 1 MB)");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError(400, "JSON tidak valid");
  }
}

const asInt = (v, fallback = null) => {
  if (v === undefined || v === null || v === "") return fallback;
  const n = Number(String(v).replace(/[^\d-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
};

async function getTenant(slug) {
  const res = await query(
    `select t.*,
            (select count(*) from products p where p.tenant_id = t.id)      as product_count,
            (select count(*) from users u where u.tenant_id = t.id)         as user_count,
            (select count(*) from sales s where s.tenant_id = t.id)         as sale_count,
            (select coalesce(sum(s.total), 0) from sales s
              where s.tenant_id = t.id and s.status <> 'void')              as revenue_all,
            (select coalesce(sum(s.total), 0) from sales s
              where s.tenant_id = t.id and s.status <> 'void'
                and s.created_at >= date_trunc('month', now()))             as revenue_month
     from tenants t where t.slug = $1`,
    [slug]
  );
  if (!res.rowCount) throw new ApiError(404, `Tenant "${slug}" tidak ditemukan`);
  return res.rows[0];
}

/* ------------------------------------------------------------
   RUTE: SISTEM
------------------------------------------------------------ */
route("GET", "/api/health", async () => {
  const started = Date.now();
  const r = await query("select version() as version, now() as time, current_database() as database");
  return {
    ok: true,
    service: "tilawati-store-api",
    database: {
      name: r.rows[0].database,
      version: r.rows[0].version.split(" on ")[0],
      latencyMs: Date.now() - started,
      time: r.rows[0].time,
    },
  };
});

route("GET", "/api/plans", async () => ({ plans: Object.values(PLANS) }));

/* ------------------------------------------------------------
   RUTE: TENANT
------------------------------------------------------------ */
route("GET", "/api/tenants", async () => {
  const r = await query(
    `select t.slug, t.name, t.city, t.plan, t.status, t.modules, t.created_at,
            (select count(*) from products p where p.tenant_id = t.id) as product_count,
            (select coalesce(sum(s.total), 0) from sales s
              where s.tenant_id = t.id and s.status <> 'void')          as revenue_all
     from tenants t order by t.name`
  );
  return { tenants: r.rows };
});

route("GET", "/api/tenant/:slug", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const [banks, subs, users, discounts, rpqs] = await Promise.all([
    query("select id, bank, number, holder, is_primary from bank_accounts where tenant_id = $1 order by sort, bank", [tenant.id]),
    query("select invoice_no, plan, amount, months, period_start, period_end, status from subscriptions where tenant_id = $1 order by period_end desc limit 12", [tenant.id]),
    query("select id, email, name, role, is_active from users where tenant_id = $1 order by role", [tenant.id]),
    query("select id, name, min_qty, kind, value, is_active from discounts where tenant_id = $1 order by min_qty, name", [tenant.id]),
    query("select id, name, district, contact, phone, fee_rate, is_active from rpqs where tenant_id = $1 order by name", [tenant.id]),
  ]);
  const activeSub = subs.rows[0] || null;
  return {
    tenant: {
      id: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      city: tenant.city,
      address: tenant.address,
      phone: tenant.phone,
      logoUrl: tenant.logo_url,
      plan: tenant.plan,
      status: tenant.status,
      trialEndsAt: tenant.trial_ends_at,
      modules: tenant.modules,
      planDetail: PLANS[tenant.plan] || null,
      subscription: activeSub,
    },
    banks: banks.rows,
    users: users.rows,
    discounts: discounts.rows,
    rpqs: rpqs.rows,
    subscriptions: subs.rows,
    stats: {
      products: Number(tenant.product_count),
      sales: Number(tenant.sale_count),
      users: Number(tenant.user_count),
      revenueAll: Number(tenant.revenue_all),
      revenueMonth: Number(tenant.revenue_month),
    },
  };
});

route("PATCH", "/api/tenant/:slug", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  const sets = [];
  const values = [];
  const allowed = ["name", "city", "address", "phone", "logo_url", "plan", "status", "modules", "trial_ends_at"];

  for (const key of allowed) {
    if (body[key] === undefined) continue;
    if (key === "plan" && !PLANS[body.plan]) throw new ApiError(400, "plan harus basic atau lengkap");
    if (key === "status" && !["trial", "active", "grace", "read_only", "suspended"].includes(body.status)) {
      throw new ApiError(400, "status tidak dikenal");
    }
    values.push(key === "modules" ? JSON.stringify(body.modules) : body[key]);
    sets.push(`${key} = $${values.length}${key === "modules" ? "::jsonb" : ""}`);
  }
  if (!sets.length) throw new ApiError(400, "Tidak ada field yang diubah");

  values.push(tenant.id);
  const r = await query(
    `update tenants set ${sets.join(", ")}, updated_at = now() where id = $${values.length}
     returning slug, name, plan, status, modules`,
    values
  );
  return { ok: true, tenant: r.rows[0] };
});

/* ------------------------------------------------------------
   RUTE: PRODUK
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/products", async ({ params, url }) => {
  const tenant = await getTenant(params.slug);
  const q = (url.searchParams.get("q") || "").trim();
  const limit = Math.min(asInt(url.searchParams.get("limit"), 200), 500);
  const r = await query(
    `select id, sku, name, category, unit, kind, stock, min_stock,
            cost, price_het, price_reseller, price_lembaga, is_active
     from products
     where tenant_id = $1
       and ($2 = '' or name ilike '%' || $2 || '%' or sku ilike '%' || $2 || '%')
     order by category, sku
     limit $3`,
    [tenant.id, q, limit]
  );
  return { tenant: tenant.slug, count: r.rowCount, products: r.rows };
});

route("POST", "/api/tenant/:slug/products", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  if (!body.sku || !body.name) throw new ApiError(400, "sku dan name wajib diisi");
  const r = await query(
    `insert into products
      (tenant_id, sku, name, category, unit, kind, stock, min_stock, cost, price_het, price_reseller, price_lembaga)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     on conflict (tenant_id, sku) do update set
       name = excluded.name, category = excluded.category, unit = excluded.unit,
       kind = excluded.kind, min_stock = excluded.min_stock, cost = excluded.cost,
       price_het = excluded.price_het, price_reseller = excluded.price_reseller,
       price_lembaga = excluded.price_lembaga
     returning *`,
    [
      tenant.id, body.sku, body.name, body.category || null, body.unit || "pcs",
      body.kind || "barang", asInt(body.stock, 0), asInt(body.min_stock, 0),
      asInt(body.cost), asInt(body.price_het), asInt(body.price_reseller), asInt(body.price_lembaga),
    ]
  );
  return { ok: true, product: r.rows[0] };
});

/* ------------------------------------------------------------
   RUTE: PENJUALAN
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/sales", async ({ params, url }) => {
  const tenant = await getTenant(params.slug);
  const limit = Math.min(asInt(url.searchParams.get("limit"), 20), 200);
  const r = await query(
    `select s.id, s.invoice_no, s.customer_name, s.channel, s.method, s.status,
            s.total, s.paid, s.cashier, s.created_at,
            coalesce(json_agg(json_build_object(
              'sku', si.sku, 'name', si.name, 'qty', si.qty,
              'price', si.price, 'subtotal', si.subtotal
            ) order by si.id) filter (where si.id is not null), '[]') as items
     from sales s
     left join sale_items si on si.sale_id = s.id
     where s.tenant_id = $1
     group by s.id
     order by s.created_at desc
     limit $2`,
    [tenant.id, limit]
  );
  return { tenant: tenant.slug, count: r.rowCount, sales: r.rows };
});

route("POST", "/api/tenant/:slug/sales", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  if (!Array.isArray(body.items) || !body.items.length) {
    throw new ApiError(400, "items wajib berisi minimal satu baris");
  }

  const sale = await tx(async (client) => {
    // Kunci per tenant supaya nomor invoice tidak bentrok saat bersamaan.
    await client.query("select pg_advisory_xact_lock(hashtext($1))", [`sale:${tenant.id}`]);

    const skus = body.items.map((it) => String(it.sku || "").trim());
    const prodRes = await client.query(
      `select id, sku, name, kind, stock, price_het, price_reseller, price_lembaga
       from products where tenant_id = $1 and sku = any($2::text[])`,
      [tenant.id, skus]
    );
    const bySku = new Map(prodRes.rows.map((p) => [p.sku, p]));

    const lines = body.items.map((it) => {
      const p = bySku.get(String(it.sku || "").trim());
      if (!p) throw new ApiError(400, `Produk ${it.sku} tidak ditemukan`);
      const qty = asInt(it.qty, 0);
      if (qty <= 0) throw new ApiError(400, `Qty ${p.sku} harus lebih dari 0`);
      if (p.kind === "barang" && p.stock < qty) {
        throw new ApiError(409, `Stok ${p.sku} tidak cukup (tersisa ${p.stock})`);
      }
      const price = asInt(it.price, null) ?? p.price_het ?? p.price_reseller ?? 0;
      return { product: p, qty, price, subtotal: qty * price };
    });

    const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
    const discount = Math.max(0, Math.min(asInt(body.discount, 0), subtotal));
    const total = subtotal - discount;
    const paid = asInt(body.paid, total);

    const seqRes = await client.query(
      `select coalesce(max(nullif(regexp_replace(invoice_no, '^.*/', ''), '')::int), 0) + 1 as next
       from sales where tenant_id = $1`,
      [tenant.id]
    );
    const seq = String(seqRes.rows[0].next).padStart(4, "0");
    const prefix = tenant.slug.replace(/[^a-z0-9]/gi, "").toUpperCase().padEnd(3, "X").slice(0, 3);
    const yyyymm = new Date().toISOString().slice(0, 7).replace("-", "");
    const invoiceNo = `${prefix}/${yyyymm}/${seq}`;

    const customerCode = body.customer_code || "c-umum";
    const custRes = await client.query(
      "select id, name from customers where tenant_id = $1 and code = $2",
      [tenant.id, customerCode]
    );
    const customer = custRes.rows[0] || { id: null, name: body.customer_name || "Umum" };

    const saleRes = await client.query(
      `insert into sales
        (tenant_id, invoice_no, customer_id, customer_name, channel, method, status,
         subtotal, discount, total, paid, cashier, note)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       returning *`,
      [
        tenant.id, invoiceNo, customer.id, customer.name,
        body.channel || "toko", body.method || "tunai",
        paid >= total ? "lunas" : "tempo",
        subtotal, discount, total, paid,
        body.cashier || "Kasir", body.note || null,
      ]
    );
    const created = saleRes.rows[0];

    const items = [];
    for (const line of lines) {
      const itemRes = await client.query(
        `insert into sale_items (sale_id, product_id, sku, name, qty, price, subtotal)
         values ($1,$2,$3,$4,$5,$6,$7) returning *`,
        [created.id, line.product.id, line.product.sku, line.product.name, line.qty, line.price, line.subtotal]
      );
      items.push(itemRes.rows[0]);
      if (line.product.kind === "barang") {
        await client.query("update products set stock = stock - $1 where id = $2", [line.qty, line.product.id]);
      }
    }
    return { sale: created, items };
  });

  return { ok: true, ...sale };
});

/* ------------------------------------------------------------
   RUTE: STATISTIK & LANGGANAN
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/stats", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const [today, series, lowStock, topProducts, recentExpenses] = await Promise.all([
    query(
      `select count(*) as transactions, coalesce(sum(total), 0) as revenue
       from sales where tenant_id = $1 and status <> 'void' and created_at::date = current_date`,
      [tenant.id]
    ),
    query(
      `select to_char(d::date, 'YYYY-MM-DD') as date, coalesce(sum(s.total), 0) as revenue
       from generate_series(current_date - interval '6 days', current_date, interval '1 day') d
       left join sales s
         on s.tenant_id = $1 and s.status <> 'void' and s.created_at::date = d::date
       group by d order by d`,
      [tenant.id]
    ),
    query(
      `select sku, name, stock, min_stock from products
       where tenant_id = $1 and kind = 'barang' and stock <= min_stock
       order by stock asc limit 10`,
      [tenant.id]
    ),
    query(
      `select si.sku, si.name, sum(si.qty) as qty, sum(si.subtotal) as revenue
       from sale_items si join sales s on s.id = si.sale_id
       where s.tenant_id = $1 and s.status <> 'void'
       group by si.sku, si.name order by revenue desc limit 5`,
      [tenant.id]
    ),
    query(
      `select date, category, note, amount from expenses
       where tenant_id = $1 order by date desc limit 5`,
      [tenant.id]
    ),
  ]);
  return {
    tenant: tenant.slug,
    today: { transactions: Number(today.rows[0].transactions), revenue: Number(today.rows[0].revenue) },
    last7Days: series.rows.map((r) => ({ date: r.date, revenue: Number(r.revenue) })),
    lowStock: lowStock.rows,
    topProducts: topProducts.rows.map((r) => ({ ...r, qty: Number(r.qty), revenue: Number(r.revenue) })),
    recentExpenses: recentExpenses.rows,
    totals: { products: Number(tenant.product_count), sales: Number(tenant.sale_count) },
  };
});

route("GET", "/api/tenant/:slug/subscriptions", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const r = await query(
    `select invoice_no, plan, amount, months, period_start, period_end, status, created_at
     from subscriptions where tenant_id = $1 order by period_end desc`,
    [tenant.id]
  );
  return { tenant: tenant.slug, subscriptions: r.rows };
});

/* ------------------------------------------------------------
   RUTE: DISKON (CRUD per tenant)
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/discounts", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const r = await query(
    "select id, name, min_qty, kind, value, is_active, created_at from discounts where tenant_id = $1 order by min_qty, name",
    [tenant.id]
  );
  return { tenant: tenant.slug, discounts: r.rows };
});

route("POST", "/api/tenant/:slug/discounts", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  if (!body.name) throw new ApiError(400, "name wajib diisi");
  const kind = body.kind === "nominal" ? "nominal" : "persen";
  const r = await query(
    `insert into discounts (tenant_id, name, min_qty, kind, value, is_active)
     values ($1, $2, $3, $4, $5, $6)
     returning id, name, min_qty, kind, value, is_active`,
    [tenant.id, String(body.name).trim(), Math.max(0, asInt(body.min_qty, 0)), kind, Math.max(0, asInt(body.value, 0)), body.is_active !== false]
  );
  return { ok: true, discount: r.rows[0] };
});

route("PATCH", "/api/tenant/:slug/discounts/:id", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  const sets = [];
  const values = [];
  if (body.name !== undefined) { values.push(String(body.name).trim()); sets.push(`name = $${values.length}`); }
  if (body.min_qty !== undefined) { values.push(Math.max(0, asInt(body.min_qty, 0))); sets.push(`min_qty = $${values.length}`); }
  if (body.kind !== undefined) { values.push(body.kind === "nominal" ? "nominal" : "persen"); sets.push(`kind = $${values.length}`); }
  if (body.value !== undefined) { values.push(Math.max(0, asInt(body.value, 0))); sets.push(`value = $${values.length}`); }
  if (body.is_active !== undefined) { values.push(Boolean(body.is_active)); sets.push(`is_active = $${values.length}`); }
  if (!sets.length) throw new ApiError(400, "Tidak ada field yang diubah");
  values.push(params.id, tenant.id);
  const r = await query(
    `update discounts set ${sets.join(", ")} where id = $${values.length - 1} and tenant_id = $${values.length}
     returning id, name, min_qty, kind, value, is_active`,
    values
  );
  if (!r.rowCount) throw new ApiError(404, "Aturan diskon tidak ditemukan");
  return { ok: true, discount: r.rows[0] };
});

route("DELETE", "/api/tenant/:slug/discounts/:id", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const r = await query("delete from discounts where id = $1 and tenant_id = $2 returning id", [params.id, tenant.id]);
  if (!r.rowCount) throw new ApiError(404, "Aturan diskon tidak ditemukan");
  return { ok: true, id: params.id };
});

/* ------------------------------------------------------------
   RUTE: RPQ (CRUD per tenant)
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/rpqs", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const r = await query(
    "select id, name, district, contact, phone, fee_rate, is_active, created_at from rpqs where tenant_id = $1 order by name",
    [tenant.id]
  );
  return { tenant: tenant.slug, rpqs: r.rows };
});

route("POST", "/api/tenant/:slug/rpqs", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  if (!body.name || !body.district) throw new ApiError(400, "name dan district wajib diisi");
  const fee = Number(body.fee_rate ?? 5);
  const r = await query(
    `insert into rpqs (tenant_id, name, district, contact, phone, fee_rate, is_active)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (tenant_id, district) do update set
       name = excluded.name, contact = excluded.contact, phone = excluded.phone,
       fee_rate = excluded.fee_rate, is_active = excluded.is_active
     returning id, name, district, contact, phone, fee_rate, is_active`,
    [tenant.id, String(body.name).trim(), String(body.district).trim(), body.contact || null, body.phone || null, Number.isFinite(fee) ? fee : 5, body.is_active !== false]
  );
  return { ok: true, rpq: r.rows[0] };
});

route("PATCH", "/api/tenant/:slug/rpqs/:id", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  const sets = [];
  const values = [];
  if (body.name !== undefined) { values.push(String(body.name).trim()); sets.push(`name = $${values.length}`); }
  if (body.district !== undefined) { values.push(String(body.district).trim()); sets.push(`district = $${values.length}`); }
  if (body.contact !== undefined) { values.push(body.contact || null); sets.push(`contact = $${values.length}`); }
  if (body.phone !== undefined) { values.push(body.phone || null); sets.push(`phone = $${values.length}`); }
  if (body.fee_rate !== undefined) { values.push(Number(body.fee_rate) || 0); sets.push(`fee_rate = $${values.length}`); }
  if (body.is_active !== undefined) { values.push(Boolean(body.is_active)); sets.push(`is_active = $${values.length}`); }
  if (!sets.length) throw new ApiError(400, "Tidak ada field yang diubah");
  values.push(params.id, tenant.id);
  const r = await query(
    `update rpqs set ${sets.join(", ")} where id = $${values.length - 1} and tenant_id = $${values.length}
     returning id, name, district, contact, phone, fee_rate, is_active`,
    values
  );
  if (!r.rowCount) throw new ApiError(404, "RPQ tidak ditemukan");
  return { ok: true, rpq: r.rows[0] };
});

route("DELETE", "/api/tenant/:slug/rpqs/:id", async ({ params }) => {
  const tenant = await getTenant(params.slug);
  const r = await query("delete from rpqs where id = $1 and tenant_id = $2 returning id", [params.id, tenant.id]);
  if (!r.rowCount) throw new ApiError(404, "RPQ tidak ditemukan");
  return { ok: true, id: params.id };
});

/* ------------------------------------------------------------
   RUTE: BUKU KAS (Pemasukan & Pengeluaran)
------------------------------------------------------------ */
route("GET", "/api/tenant/:slug/expenses", async ({ params, url }) => {
  const tenant = await getTenant(params.slug);
  const kind = url.searchParams.get("kind");
  const r = await query(
    `select id, date, kind, method, status, category, note, amount, created_by, created_at
     from expenses
     where tenant_id = $1 and ($2::text is null or kind = $2)
     order by date desc, created_at desc limit 200`,
    [tenant.id, kind === "masuk" || kind === "keluar" ? kind : null]
  );
  return { tenant: tenant.slug, entries: r.rows };
});

route("POST", "/api/tenant/:slug/expenses", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  const amount = asInt(body.amount);
  if (amount == null || amount < 0) throw new ApiError(400, "amount wajib diisi (>= 0)");
  const kind = body.kind === "masuk" ? "masuk" : "keluar";
  const r = await query(
    `insert into expenses (tenant_id, date, kind, method, status, category, note, amount, created_by)
     values ($1, coalesce($2::date, current_date), $3, $4, 'posted', $5, $6, $7, $8)
     returning id, date, kind, method, status, category, note, amount, created_by, created_at`,
    [tenant.id, body.date || null, kind, body.method || "Tunai", body.category || null, body.note || null, amount, body.created_by || null]
  );
  return { ok: true, entry: r.rows[0] };
});

route("PATCH", "/api/tenant/:slug/expenses/:id", async ({ params, body }) => {
  const tenant = await getTenant(params.slug);
  if (body.status && !["posted", "void"].includes(body.status)) {
    throw new ApiError(400, "status harus posted atau void");
  }
  const sets = [];
  const values = [];
  if (body.status !== undefined) { values.push(body.status); sets.push(`status = $${values.length}`); }
  if (body.category !== undefined) { values.push(body.category); sets.push(`category = $${values.length}`); }
  if (body.note !== undefined) { values.push(body.note); sets.push(`note = $${values.length}`); }
  if (body.amount !== undefined) { values.push(Math.max(0, asInt(body.amount, 0))); sets.push(`amount = $${values.length}`); }
  if (!sets.length) throw new ApiError(400, "Tidak ada field yang diubah");
  values.push(params.id, tenant.id);
  const r = await query(
    `update expenses set ${sets.join(", ")} where id = $${values.length - 1} and tenant_id = $${values.length}
     returning id, date, kind, method, status, category, note, amount, created_by`,
    values
  );
  if (!r.rowCount) throw new ApiError(404, "Entri kas tidak ditemukan");
  return { ok: true, entry: r.rows[0] };
});

/* ------------------------------------------------------------
   ENTRY POINT
------------------------------------------------------------ */
async function handle(req, res, url) {
  if (!url.pathname.startsWith("/api/")) return false;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "content-type",
    });
    res.end();
    return true;
  }

  let matchedRoute = null;
  let params = null;
  for (const r of routes) {
    if (r.method !== req.method) continue;
    const m = match(r.parts, url.pathname);
    if (m) {
      matchedRoute = r;
      params = m;
      break;
    }
  }

  if (!matchedRoute) {
    sendJson(res, 404, { ok: false, error: `Rute ${req.method} ${url.pathname} tidak ada` });
    return true;
  }

  try {
    const body = ["POST", "PATCH", "PUT"].includes(req.method) ? await readJson(req) : {};
    const result = await matchedRoute.handler({ req, res, url, params, body });
    sendJson(res, 200, result);
  } catch (err) {
    const status = err instanceof ApiError ? err.status : 500;
    if (status >= 500) console.error("[api]", err);
    sendJson(res, status, {
      ok: false,
      error: err instanceof ApiError ? err.message : "Kesalahan server: " + err.message,
      ...(err.extra || {}),
    });
  }
  return true;
}

module.exports = { handle, PLANS };
