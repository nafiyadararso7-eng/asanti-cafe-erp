-- ════════════════════════════════════════════════════════════════════════════
-- Asanti ERP — Initial schema (PLan.MD §5)
-- Forward-only. Never edit after merge; add a new migration instead.
--
-- Conventions (§5.1):
--   money      numeric(14,2)
--   quantities numeric(14,4)
--   timestamps timestamptz default now()
--   ids        uuid default gen_random_uuid()
--   soft delete via deleted_at (nullable); active = deleted_at is null
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;       -- gen_random_uuid(), crypt(), gen_salt()
create extension if not exists citext;          -- case-insensitive email

-- ─────────────── ENUM TYPES (§5.2) ───────────────
create type user_role           as enum ('owner', 'manager', 'cashier');
create type waiter_status       as enum ('active', 'sick_leave', 'rest_day', 'resigned');
create type staff_status        as enum ('active', 'inactive');
create type unit_kind           as enum ('gram','kg','quintal','liter','ml','piece','box');
create type order_status        as enum ('open', 'kitchen_sent', 'closed', 'paid', 'cancelled', 'refunded');
create type payment_method      as enum ('cash', 'telebirr', 'cbe', 'awash', 'dashen', 'other_bank');
create type stock_movement_type as enum (
  'purchase_in', 'order_deduction', 'wastage', 'allowance',
  'count_adjustment', 'transfer_in', 'transfer_out', 'return_in'
);
create type finance_record_type as enum ('order_revenue','wastage','allowance','expense','refund');
create type wastage_reason      as enum ('expired','spoiled','damaged','overcooked','contaminated','other');
create type meal_type           as enum ('breakfast','lunch','dinner','snack');
create type po_status           as enum ('draft','sent','partially_received','received','cancelled');
create type shift_status        as enum ('open','closed');

-- ═══════════════════════ TENANCY & LOCATIONS ═══════════════════════
create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text,
  tin text,                                  -- Ethiopian tax id (nullable)
  vat_rate numeric(5,2) not null default 15.00,
  currency text not null default 'ETB',
  default_locale text not null default 'en',
  created_at timestamptz default now()
);

create table locations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  address text,
  timezone text not null default 'Africa/Addis_Ababa',
  is_active boolean not null default true,
  created_at timestamptz default now()
);
create index on locations (tenant_id);

-- ═══════════════════════ USERS (auth.users is source of truth) ═══════════════════════
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references tenants(id),
  full_name text not null,
  phone_number text,
  role user_role not null,
  pin_hash text,                             -- bcrypt (pgcrypto); null for owner if unused
  status staff_status not null default 'active',
  failed_pin_attempts int not null default 0,
  locked_until timestamptz,
  security_question text,
  security_answer_hash text,                 -- bcrypt
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);
create index on profiles (tenant_id) where deleted_at is null;
create index on profiles (phone_number) where deleted_at is null;

-- A manager could oversee multiple locations.
create table user_locations (
  user_id uuid references profiles(id) on delete cascade,
  location_id uuid references locations(id) on delete cascade,
  primary key (user_id, location_id)
);
create index on user_locations (location_id);

-- ═══════════════════════ WAITERS (no login) ═══════════════════════
create table waiters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  full_name text not null,
  phone_number text,
  status waiter_status not null default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);
create index on waiters (location_id) where deleted_at is null;

-- ═══════════════════════ SUPPLIERS ═══════════════════════
create table suppliers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  contact_name text,
  phone text,
  email text,
  payment_terms_days int default 0,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);
create index on suppliers (tenant_id) where deleted_at is null;

-- ═══════════════════════ INVENTORY ═══════════════════════
create table raw_materials (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text not null,
  unit unit_kind not null,
  piece_weight_grams numeric(14,4),          -- only when unit='piece'
  min_stock_alert numeric(14,4) not null default 0,
  is_perishable boolean not null default false,
  shelf_life_days int,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);
create unique index raw_materials_tenant_name_uq
  on raw_materials (tenant_id, name) where deleted_at is null;
create index on raw_materials (tenant_id) where deleted_at is null;

-- Per-location stock (kept consistent only by RPCs).
create table inventory (
  location_id uuid references locations(id),
  raw_material_id uuid references raw_materials(id),
  on_hand numeric(14,4) not null default 0,
  moving_avg_cost numeric(14,4) not null default 0,   -- WAC, ETB per base unit
  last_counted_at timestamptz,
  updated_at timestamptz default now(),
  primary key (location_id, raw_material_id)
);
create index on inventory (location_id);

-- Full audit trail. INSERT-only.
create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  raw_material_id uuid not null references raw_materials(id),
  movement_type stock_movement_type not null,
  quantity_change numeric(14,4) not null,    -- positive in, negative out
  unit_cost numeric(14,4),
  stock_before numeric(14,4) not null,
  stock_after numeric(14,4) not null,
  ref_table text,
  ref_id uuid,
  performed_by uuid references profiles(id),
  created_at timestamptz default now()
);
create index on stock_movements (location_id, created_at desc);
create index on stock_movements (raw_material_id, created_at desc);
create index on stock_movements (ref_table, ref_id);

-- ═══════════════════════ PURCHASING ═══════════════════════
create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  po_number text not null,
  supplier_id uuid references suppliers(id),
  status po_status not null default 'draft',
  expected_date date,
  notes text,
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (tenant_id, po_number)
);
create index on purchase_orders (location_id, status);
create index on purchase_orders (supplier_id);

create table purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references purchase_orders(id) on delete cascade,
  raw_material_id uuid not null references raw_materials(id),
  quantity_ordered numeric(14,4) not null check (quantity_ordered > 0),
  quantity_received numeric(14,4) not null default 0,
  unit unit_kind not null,
  unit_price numeric(14,4) not null check (unit_price >= 0),
  total_price numeric(14,2) generated always as (quantity_ordered * unit_price) stored
);
create index on purchase_order_items (purchase_order_id);

-- A "purchase" is a receipt event against a PO (or ad-hoc without one).
create table purchases (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  purchase_order_id uuid references purchase_orders(id),
  raw_material_id uuid not null references raw_materials(id),
  supplier_id uuid references suppliers(id),
  quantity numeric(14,4) not null check (quantity > 0),
  unit unit_kind not null,
  total_price numeric(14,2) not null check (total_price > 0),
  price_per_unit numeric(14,4) not null check (price_per_unit > 0),
  notes text,
  received_at date not null default current_date,
  recorded_by uuid references profiles(id),
  created_at timestamptz default now()
);
create index on purchases (location_id, created_at desc);
create index on purchases (raw_material_id, created_at desc);

-- ═══════════════════════ RECIPES ═══════════════════════
create table recipes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text not null,
  image_url text,
  description text,
  current_version int not null default 1,
  selling_price numeric(14,2) not null default 0,
  is_published boolean not null default false,
  menu_sort_order int default 100,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);
create unique index recipes_tenant_name_uq
  on recipes (tenant_id, name) where deleted_at is null;
create index on recipes (tenant_id, is_published) where deleted_at is null;

-- Versioned snapshot — every recipe edit bumps a version.
create table recipe_versions (
  recipe_id uuid references recipes(id) on delete cascade,
  version int not null,
  selling_price numeric(14,2) not null,
  food_cost numeric(14,2) not null,          -- computed at publish time, ETB
  created_at timestamptz default now(),
  primary key (recipe_id, version)
);

create table recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  version int not null,
  raw_material_id uuid not null references raw_materials(id),
  quantity numeric(14,4) not null check (quantity > 0),
  unit unit_kind not null,
  gram_equivalent numeric(14,4),
  foreign key (recipe_id, version) references recipe_versions(recipe_id, version) on delete cascade
);
create index on recipe_ingredients (recipe_id, version);
create index on recipe_ingredients (raw_material_id);

create table recipe_modifiers (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  name text not null,
  price_delta numeric(14,2) not null default 0,
  affects_cost boolean not null default false,
  raw_material_id uuid references raw_materials(id),
  quantity_delta numeric(14,4)
);
create index on recipe_modifiers (recipe_id);

-- ═══════════════════════ FLOOR PLAN ═══════════════════════
create table tables (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  label text not null,                       -- 'T1', 'Bar-3'
  seats int default 2,
  area text,
  is_active boolean not null default true,
  unique (location_id, label)
);

-- ═══════════════════════ SHIFTS / TILL ═══════════════════════
-- (Defined before orders: orders.shift_id references shifts.)
create table shifts (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  cashier_id uuid not null references profiles(id),
  status shift_status not null default 'open',
  opening_float numeric(14,2) not null default 0,
  declared_cash numeric(14,2),
  expected_cash numeric(14,2),
  cash_variance numeric(14,2),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  notes text
);
create index on shifts (location_id, status);
create index on shifts (cashier_id);

-- ═══════════════════════ ORDERS ═══════════════════════
create sequence order_number_seq;

create table orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  shift_id uuid references shifts(id),
  order_number text not null,                -- ORD-000123, generated in RPC
  table_id uuid references tables(id),
  waiter_id uuid references waiters(id) on delete set null,
  status order_status not null default 'open',
  vat_applied boolean not null default true,
  vat_amount numeric(14,2) not null default 0,
  service_charge numeric(14,2) not null default 0,
  discount_amount numeric(14,2) not null default 0,
  discount_reason text,
  discount_approved_by uuid references profiles(id),
  subtotal numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  notes text,
  opened_by uuid references profiles(id),
  opened_at timestamptz not null default now(),
  kitchen_sent_at timestamptz,
  closed_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by uuid references profiles(id),
  cancellation_reason text
);
create index on orders (location_id, status, opened_at desc);
create index on orders (shift_id);
create index on orders (waiter_id);
create unique index on orders (tenant_id, order_number);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  recipe_id uuid not null references recipes(id),
  recipe_version int not null,               -- snapshot for accurate historical cost
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price numeric(14,2) not null,
  modifiers jsonb default '[]'::jsonb,
  notes text,
  subtotal numeric(14,2) not null,
  sent_to_kitchen_at timestamptz,
  ready_at timestamptz,                       -- KDS mark-ready (PLan.MD §10.7)
  foreign key (recipe_id, recipe_version) references recipe_versions(recipe_id, version)
);
create index on order_items (order_id);

create table order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  payment_method payment_method not null,
  bank_name text,
  reference text,
  amount numeric(14,2) not null check (amount > 0),
  created_at timestamptz default now()
);
create index on order_payments (order_id);

-- Refunds & voids — separate immutable rows, never edit paid orders.
create table order_refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  amount numeric(14,2) not null,
  reason text not null,
  approved_by uuid not null references profiles(id),
  created_at timestamptz default now()
);
create index on order_refunds (order_id);

-- ═══════════════════════ FINANCE LEDGER ═══════════════════════
create table finance_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  record_type finance_record_type not null,
  order_id uuid references orders(id),
  category text,
  revenue numeric(14,2) not null default 0,
  food_cost numeric(14,2) not null default 0,
  profit numeric(14,2) not null default 0,
  vat numeric(14,2) not null default 0,
  amount numeric(14,2) not null default 0,
  waiter_id uuid references waiters(id),
  shift_id uuid references shifts(id),
  recorded_at timestamptz not null default now()
);
create index on finance_records (location_id, recorded_at desc);
create index on finance_records (record_type, recorded_at desc);
create index on finance_records (shift_id);

create table wastage_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  raw_material_id uuid not null references raw_materials(id),
  quantity numeric(14,4) not null check (quantity > 0),
  unit unit_kind not null,
  reason wastage_reason not null,
  reason_detail text,
  estimated_cost numeric(14,2) not null,
  occurred_on date not null default current_date,
  notes text,
  recorded_by uuid references profiles(id),
  created_at timestamptz default now()
);
create index on wastage_records (location_id, occurred_on desc);

create table allowance_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  staff_id uuid references profiles(id),
  waiter_id uuid references waiters(id),
  recipe_id uuid not null references recipes(id),
  recipe_version int not null,
  quantity numeric(14,4) not null default 1,
  meal_type meal_type,
  food_cost numeric(14,2) not null,
  occurred_on date not null default current_date,
  notes text,
  recorded_by uuid references profiles(id),
  created_at timestamptz default now(),
  foreign key (recipe_id, recipe_version) references recipe_versions(recipe_id, version)
);
create index on allowance_records (location_id, occurred_on desc);

create table expenses_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  name text not null,
  category text not null,
  reason text,
  amount numeric(14,2) not null check (amount > 0),
  occurred_on date not null default current_date,
  receipt_url text,
  recorded_by uuid references profiles(id),
  created_at timestamptz default now()
);
create index on expenses_records (location_id, occurred_on desc);

-- ═══════════════════════ STOCK COUNT ═══════════════════════
create table stock_counts (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  performed_by uuid references profiles(id),
  status text not null check (status in ('draft','finalized')),
  started_at timestamptz default now(),
  finalized_at timestamptz
);
create index on stock_counts (location_id, status);

create table stock_count_lines (
  id uuid primary key default gen_random_uuid(),
  stock_count_id uuid not null references stock_counts(id) on delete cascade,
  raw_material_id uuid references raw_materials(id),
  system_quantity numeric(14,4) not null,
  counted_quantity numeric(14,4) not null,
  variance numeric(14,4) generated always as (counted_quantity - system_quantity) stored,
  notes text
);
create index on stock_count_lines (stock_count_id);

-- ═══════════════════════ NOTIFICATIONS ═══════════════════════
create table notifications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid references locations(id),
  target_role user_role,
  target_user_id uuid references profiles(id),
  type text not null,
  title text not null,
  message text not null,
  link text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz default now()
);
create index on notifications (target_user_id, is_read, created_at desc);
create index on notifications (target_role, location_id, is_read, created_at desc);

-- ═══════════════════════ AUDIT LOG ═══════════════════════
create table audit_log (
  id bigserial primary key,
  tenant_id uuid,
  actor_id uuid,
  action text not null,                      -- 'recipe.update', 'order.refund', ...
  entity_table text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz default now()
);
create index on audit_log (entity_table, entity_id, created_at desc);
create index on audit_log (actor_id, created_at desc);

-- Hot-path composite indexes (§5.5)
create index orders_active_status_idx
  on orders (location_id, status) where status in ('open','kitchen_sent','closed');
create index on orders (location_id, opened_at desc);
create index on finance_records (location_id, recorded_at desc, record_type);
