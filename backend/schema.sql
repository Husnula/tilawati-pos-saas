/* ============================================================
   Tilawati Store — skema awal (multi-tenant)
   Satu baris tenants = satu toko/cabang pelanggan SaaS.
   ============================================================ */

create table if not exists tenants (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  city          text,
  address       text,
  phone         text,
  logo_url      text,
  plan          text not null default 'basic' check (plan in ('basic', 'lengkap')),
  status        text not null default 'trial'
                check (status in ('trial', 'active', 'grace', 'read_only', 'suspended')),
  trial_ends_at date,
  modules       jsonb not null default '{"equity_sharing": false}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists bank_accounts (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  bank       text not null,
  number     text not null,
  holder     text not null,
  is_primary boolean not null default false,
  sort       int not null default 0,
  unique (tenant_id, bank, number)
);

create table if not exists users (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid references tenants(id) on delete cascade, -- null = superadmin platform
  email      text not null unique,
  name       text not null,
  role       text not null check (role in ('superadmin', 'admin', 'pengurus', 'kasir', 'pemilik')),
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  code        text not null,
  type        text not null default 'umum' check (type in ('umum', 'lembaga', 'rpq')),
  name        text not null,
  institution text,
  phone       text,
  address     text,
  district    text,
  unique (tenant_id, code)
);

create table if not exists products (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  sku           text not null,
  name          text not null,
  category      text,
  unit          text not null default 'pcs',
  kind          text not null default 'barang' check (kind in ('barang', 'non-stok', 'jasa')),
  stock         int, -- null untuk non-stok/jasa
  min_stock     int not null default 0,
  cost          int,
  price_het     int,
  price_reseller int,
  price_lembaga int,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  unique (tenant_id, sku)
);

create table if not exists sales (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  invoice_no    text not null,
  customer_id   uuid references customers(id) on delete set null,
  customer_name text not null default 'Umum',
  channel       text not null default 'toko' check (channel in ('toko', 'lembaga', 'rpq')),
  method        text not null default 'tunai' check (method in ('tunai', 'transfer', 'tempo')),
  status        text not null default 'lunas' check (status in ('lunas', 'tempo', 'void')),
  subtotal      int not null default 0,
  discount      int not null default 0,
  total         int not null default 0,
  paid          int not null default 0,
  cashier       text,
  note          text,
  created_at    timestamptz not null default now(),
  unique (tenant_id, invoice_no)
);

create table if not exists sale_items (
  id         bigserial primary key,
  sale_id    uuid not null references sales(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  sku        text,
  name       text not null,
  qty        int not null check (qty > 0),
  price      int not null,
  subtotal   int not null
);

create table if not exists expenses (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  date       date not null default current_date,
  kind       text not null default 'keluar' check (kind in ('masuk', 'keluar')),
  method     text not null default 'Tunai',
  status     text not null default 'posted' check (status in ('posted', 'void')),
  category   text,
  note       text,
  amount     int not null check (amount >= 0),
  created_by text,
  created_at timestamptz not null default now()
);

alter table expenses add column if not exists kind text not null default 'keluar';
alter table expenses add column if not exists method text not null default 'Tunai';
alter table expenses add column if not exists status text not null default 'posted';

create table if not exists discounts (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  name       text not null,
  min_qty    int not null default 0 check (min_qty >= 0),
  kind       text not null default 'persen' check (kind in ('persen', 'nominal')),
  value      int not null default 0 check (value >= 0),
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists rpqs (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  name       text not null,
  district   text not null,
  contact    text,
  phone      text,
  fee_rate   numeric(5,2) not null default 5,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, district)
);

create table if not exists subscriptions (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references tenants(id) on delete cascade,
  invoice_no   text not null,
  plan         text not null check (plan in ('basic', 'lengkap')),
  amount       int not null,
  months       int not null default 1,
  period_start date not null,
  period_end   date not null,
  status       text not null default 'paid' check (status in ('paid', 'pending', 'failed', 'refund')),
  created_at   timestamptz not null default now(),
  unique (tenant_id, invoice_no)
);

create index if not exists idx_products_tenant on products(tenant_id);
create index if not exists idx_sales_tenant_created on sales(tenant_id, created_at desc);
create index if not exists idx_sale_items_sale on sale_items(sale_id);
create index if not exists idx_expenses_tenant_date on expenses(tenant_id, date desc);
create index if not exists idx_subscriptions_tenant on subscriptions(tenant_id, period_end desc);
create index if not exists idx_customers_tenant on customers(tenant_id);
create index if not exists idx_users_tenant on users(tenant_id);
create index if not exists idx_discounts_tenant on discounts(tenant_id);
create index if not exists idx_rpqs_tenant on rpqs(tenant_id);
