/* ============================================================
   Tilawati Store — data demo (tenant: Toko Kitab Al-Hikmah)
   Aman dijalankan berulang: semua pakai ON CONFLICT DO NOTHING.
   ============================================================ */

insert into tenants (slug, name, city, address, phone, plan, status, trial_ends_at, modules)
values (
  'al-hikmah',
  'Toko Kitab Al-Hikmah',
  'Sidoarjo',
  'Jl. Raya Semanding No. 12, Sidoarjo',
  '0812-1111-2222',
  'basic',
  'active',
  null,
  '{"equity_sharing": false}'::jsonb
)
on conflict (slug) do nothing;

insert into bank_accounts (tenant_id, bank, number, holder, is_primary, sort)
select t.id, v.bank, v.number, v.holder, v.is_primary, v.sort
from tenants t
cross join (values
  ('BSI',  '7211 8899 01', 'Toko Kitab Al-Hikmah', true,  1),
  ('BRI',  '3021 0112 4455', 'Toko Kitab Al-Hikmah', false, 2)
) as v(bank, number, holder, is_primary, sort)
where t.slug = 'al-hikmah'
on conflict do nothing;

insert into users (tenant_id, email, name, role)
select t.id, v.email, v.name, v.role
from tenants t
cross join (values
  ('admin@alhikmah.id',    'Bagus AR',      'admin'),
  ('kasir@alhikmah.id',    'Siti Aminah',   'kasir'),
  ('pengawas@alhikmah.id', 'H. Nurokhim',   'pengurus'),
  ('pemilik@alhikmah.id',  'Bagus AR',      'pemilik')
) as v(email, name, role)
where t.slug = 'al-hikmah'
on conflict (email) do nothing;

insert into users (tenant_id, email, name, role)
values (null, 'pakhusnulid@gmail.com', 'Kepala SaaS', 'superadmin')
on conflict (email) do nothing;

insert into customers (tenant_id, code, type, name, institution, phone, address, district)
select t.id, v.code, v.type, v.name, v.institution, v.phone, v.address, v.district
from tenants t
cross join (values
  ('c-umum',    'umum',   'Umum',                '—',                     '',               '—',                          '—'),
  ('c-hikmah',  'lembaga','TPQ Al-Hikmah',       'TPQ Al-Hikmah',         '0812-1111-2222', 'Jl. Raya Semanding No. 12',  'Semanding'),
  ('c-nurul',   'lembaga','TPQ Nurul Iman',      'TPQ Nurul Iman',        '0812-2222-3333', 'Jl. Merakurak No. 4',        'Merakurak'),
  ('c-sdmuh',   'lembaga','SD Muhammadiyah 1',   'SD Muhammadiyah 1',     '0812-3333-4444', 'Jl. Palang No. 8',           'Palang'),
  ('c-falah',   'lembaga','TPQ Al-Falah',        'TPQ Al-Falah',          '0812-4444-5555', 'Jl. Jenu No. 21',            'Jenu'),
  ('c-annur',   'lembaga','TPQ An-Nur',          'TPQ An-Nur',            '0812-5555-6666', 'Jl. Tambakboyo No. 3',       'Tambakboyo'),
  ('c-madin',   'lembaga','MTs Negeri Sidoarjo', 'MTs Negeri Sidoarjo',   '0812-9999-0000', 'Jl. Raya Sidoarjo No. 1',    'Sidoarjo'),
  ('c-rpq-sem', 'rpq',    'RPQ Semanding',       'RPQ Semanding',         '0812-6666-0001', 'Kec. Semanding',             'Semanding'),
  ('c-rpq-mer', 'rpq',    'RPQ Merakurak',       'RPQ Merakurak',         '0812-7777-0002', 'Kec. Merakurak',             'Merakurak'),
  ('c-rpq-pal', 'rpq',    'RPQ Palang',          'RPQ Palang',            '0812-8888-0003', 'Kec. Palang',                'Palang')
) as v(code, type, name, institution, phone, address, district)
where t.slug = 'al-hikmah'
on conflict (tenant_id, code) do nothing;

insert into products (tenant_id, sku, name, category, unit, kind, stock, min_stock, cost, price_het, price_reseller, price_lembaga)
select t.id, v.sku, v.name, v.category, v.unit, v.kind, v.stock, v.min_stock, v.cost, v.het, v.reseller, v.lembaga
from tenants t
cross join (values
  ('TLW-001', 'Tilawati 1',                 'Buku',        'eks',  'barang',   120, 20,  8100, 8100, 5580, 6750),
  ('TLW-002', 'Tilawati 2',                 'Buku',        'eks',  'barang',    96, 20,  8100, 8100, 5580, 6750),
  ('TLW-003', 'Tilawati 3',                 'Buku',        'eks',  'barang',    80, 20,  8100, 8100, 5580, 6750),
  ('TLW-004', 'Tilawati 4',                 'Buku',        'eks',  'barang',    64, 15,  8100, 8100, 5580, 6750),
  ('TLW-005', 'Tilawati 5',                 'Buku',        'eks',  'barang',    10, 15,  8100, 8100, 5580, 6750),
  ('TLW-006', 'Tilawati 6',                 'Buku',        'eks',  'barang',    40, 10,  8100, 8100, 5580, 6750),
  ('TLW-007', 'Panduan 7 Lagu',             'Buku',        'eks',  'barang',    25, 10, 15000,15000,10000,13000),
  ('TLW-008', 'Al-Qur''an Hafalan',         'Buku',        'eks',  'barang',    30, 10, 45000,45000,32000,40000),
  ('PRG-001', 'Tilawati Peraga 1',          'Alat Peraga', 'set',  'barang',    84, 10, 42000,42000,33600,36750),
  ('PRG-002', 'Tilawati Peraga 2',          'Alat Peraga', 'set',  'barang',    60, 10, 42000,42000,33600,36750),
  ('PRG-003', 'Tilawati Peraga 3',          'Alat Peraga', 'set',  'barang',    45, 10, 42000,42000,33600,36750),
  ('PRG-004', 'Meja Mengaji Lipat',         'Alat Peraga', 'unit', 'barang',     1,  2,275000,275000,210000,250000),
  ('PAUD-01', 'Tilawati PAUD',              'Buku',        'eks',  'barang',    40, 10,  9000, 9000, 6300, 7200),
  ('KTB-001', 'Kitabati 1',                 'Buku',        'eks',  'barang',   110, 15,  9000, 9000, 5580, 6750),
  ('KTB-002', 'Kitabati 2',                 'Buku',        'eks',  'barang',    90, 15,  9000, 9000, 5580, 6750),
  ('SRG-01',  'Batik Santri (Hijau)',       'Seragam',     'pcs',  'barang',    12,  5, 43000,43000,36000,40000),
  ('SRG-02',  'Sarung Tilawati (Santri)',   'Seragam',     'pcs',  'barang',     8,  5, 70000,70000,60000,67000),
  ('SRG-03',  'Songkok Tilawati',           'Seragam',     'pcs',  'barang',     2,  3, 45000,45000,null, null),
  ('SRG-04',  'Seragam Tilawati Lengkap',   'Seragam',     'pcs',  'barang',     2,  3,185000,185000,175000,185000),
  ('LIS-01',  'KEY Android (Lisensi)',      'Lisensi',     'unit', 'non-stok', null, 0,150000,150000,120000,140000),
  ('LIS-02',  'Paket Lisensi Digital TPQ',  'Lisensi',     'paket','non-stok', null, 0,600000,600000,450000,550000),
  ('JSA-01',  'Pendaftaran Penataran',      'Jasa',        'orang','jasa',     null, 0,350000,350000,null, 300000)
) as v(sku, name, category, unit, kind, stock, min_stock, cost, het, reseller, lembaga)
where t.slug = 'al-hikmah'
on conflict (tenant_id, sku) do nothing;

insert into expenses (tenant_id, date, category, note, amount, created_by)
select t.id, v.date::date, v.category, v.note, v.amount, 'Bagus'
from tenants t
cross join (values
  ('2026-12-02', 'Operasional', 'Listrik & internet toko', 185000),
  ('2026-12-04', 'Gaji',        'Upah harian pegawai',     450000),
  ('2026-12-07', 'Pengiriman',  'Ongkos kirim pesanan RPQ', 95000),
  ('2026-12-09', 'Operasional', 'ATK & plastik kemasan',    67000)
) as v(date, category, note, amount)
where t.slug = 'al-hikmah'
  and not exists (select 1 from expenses e where e.tenant_id = t.id and e.note = v.note);

insert into subscriptions (tenant_id, invoice_no, plan, amount, months, period_start, period_end, status)
select t.id, v.invoice_no, v.plan, v.amount, v.months, v.period_start::date, v.period_end::date, 'paid'
from tenants t
cross join (values
  ('INV/2026/0001', 'basic', 49000, 1, '2026-10-15', '2026-11-14'),
  ('INV/2026/0002', 'basic', 49000, 1, '2026-11-15', '2026-12-14'),
  ('INV/2026/0003', 'basic', 49000, 1, '2026-12-15', '2027-01-14')
) as v(invoice_no, plan, amount, months, period_start, period_end)
where t.slug = 'al-hikmah'
on conflict (tenant_id, invoice_no) do nothing;

/* ---------- contoh penjualan ---------- */
insert into sales (tenant_id, invoice_no, customer_id, customer_name, channel, method, status, subtotal, total, paid, cashier, created_at)
select
  t.id, v.invoice_no,
  (select c.id from customers c where c.tenant_id = t.id and c.code = v.customer_code),
  (select c.name from customers c where c.tenant_id = t.id and c.code = v.customer_code),
  v.channel, v.method, 'lunas', v.total, v.total, v.total, v.cashier, v.created_at::timestamptz
from tenants t
cross join (values
  ('AHM/202612/0003', 'c-annur',  'lembaga', 'transfer', 526500,  'Bagus', '2026-12-10 09:15:00+07'),
  ('AHM/202612/0002', 'c-rpq-sem','rpq',     'tunai',    819000,  'Siti',  '2026-12-10 11:40:00+07'),
  ('AHM/202612/0001', 'c-hikmah', 'lembaga', 'transfer', 6660000, 'Bagus', '2026-12-07 10:05:00+07')
) as v(invoice_no, customer_code, channel, method, total, cashier, created_at)
where t.slug = 'al-hikmah'
on conflict (tenant_id, invoice_no) do nothing;

insert into sale_items (sale_id, product_id, sku, name, qty, price, subtotal)
select s.id, p.id, p.sku, p.name, v.qty, v.price, v.qty * v.price
from sales s
join tenants t on t.id = s.tenant_id and t.slug = 'al-hikmah'
cross join (values
  ('AHM/202612/0003', 'TLW-001', 40, 8100),
  ('AHM/202612/0003', 'TLW-002', 30, 6750),
  ('AHM/202612/0002', 'TLW-003', 100, 6750),
  ('AHM/202612/0002', 'PAUD-01', 20, 7200),
  ('AHM/202612/0001', 'TLW-001', 200, 8100),
  ('AHM/202612/0001', 'PRG-001', 150, 33600)
) as v(invoice_no, sku, qty, price)
join products p on p.tenant_id = t.id and p.sku = v.sku
where v.invoice_no = s.invoice_no
  and not exists (select 1 from sale_items si where si.sale_id = s.id and si.sku = v.sku);
