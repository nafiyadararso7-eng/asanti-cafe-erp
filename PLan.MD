# Asanti Café & Restaurant — ERP System Master Plan (v2)

**Business:** Asanti Café & Restaurant, Addis Ababa, Ethiopia
**Built by:** Yosen Ararso Web Development / PikoBlend
**Stack:** React + TypeScript + Tailwind + Framer Motion · Supabase (Postgres + Auth + Storage + Realtime + Edge Functions)
**Currency:** ETB (Ethiopian Birr) — `ETB X,XXX.XX`
**Locales:** English (default), Amharic (አማርኛ)
**Dates:** locale-aware, default `DD/MM/YYYY` · Times: 12hr AM/PM

> This document supersedes the v1 plan. It preserves every working feature
> and visual decision from v1 and rebuilds the architectural layers
> underneath so the system is production-ready, auditable, secure under
> concurrency, and able to grow to multiple locations without rewrites.

---

## 0. What changed from v1, and why

| Area | v1 | v2 | Why |
|---|---|---|---|
| Transactions | Multi-step writes from React | All money/stock writes through Postgres RPC | Client can't do multi-table atomic writes; partial failures corrupted state in v1 |
| Stock concurrency | Read-modify-write from JS | Atomic SQL `UPDATE … SET stock = stock - x` inside RPC with row locks | Two cashiers ringing at once would over-deplete |
| Auth | Custom email+password + custom PIN, SHA-256 | Supabase Auth as the JWT source of truth; PIN is a second factor, hashed with bcrypt | Custom auth bypasses RLS, SHA-256 is brute-forceable |
| RLS | Vaguely mentioned | Specified per table, in §9 | A leaked anon key today owns the business |
| Recipe ↔ Menu | Two tables auto-synced | Single `recipes` table, `is_published` + menu metadata | Two sources of truth always drift |
| Recipe versioning | None | `recipe_versions` snapshotted at order time | Historical food-cost stays accurate when recipes change |
| Cost method | Naïve cumulative average | Moving WAC computed in DB, with optional FIFO upgrade path | v1 formula skews wrong after a few months of price inflation |
| Inventory event | Stock deducts on payment | Stock deducts on `kitchen_sent`; cancellations after that are tracked as wastage | Matches actual kitchen consumption; surfaces shrinkage |
| Reporting | Browser PDF | Edge Function PDF | Yearly reports crash the browser |
| Multi-location | Not modelled | `location_id` everywhere from day one | Cheap now, painful later |
| Types | Plain JS | TypeScript + generated Supabase types | Money math without types is asking for production bugs |
| Testing | Not mentioned | Vitest unit + Playwright E2E for the cash flow paths | Required for anything touching money |
| Observability | None | Sentry + Supabase logs + Edge Function structured logs | You can't debug a café from a Postgres dashboard |
| Missing modules | — | Shift/Till reconciliation · KDS · Modifiers · Floor plan · Supplier CRM · Purchase orders · Stock count · Refund/Void with audit · Localization · FDC-ready receipt model | Standard café ERP features |

---

## 1. System architecture

```
┌────────────────────────────────────────────────────────────────────┐
│ Browser / Tablet (React + TS + Tailwind + Framer Motion + Vite)    │
│  ├─ TanStack Query (server state, cache, optimistic updates)       │
│  ├─ Zustand (UI state, current-order draft, modals)                │
│  ├─ React Hook Form + Zod (validated forms)                        │
│  ├─ i18next (en / am)                                              │
│  └─ Supabase JS client (auth, realtime, storage, RPC)              │
└────────────────────────────────────────────────────────────────────┘
                              │ HTTPS (JWT)
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│ Supabase                                                           │
│  ├─ Auth (JWT + refresh; owner via password + TOTP; staff via PIN  │
│  │    challenge → short-lived JWT)                                 │
│  ├─ Postgres                                                       │
│  │    • Tables, enums, indexes, RLS                                │
│  │    • RPC functions for transactional flows:                     │
│  │        – confirm_payment(...)                                   │
│  │        – send_to_kitchen(...)                                   │
│  │        – record_purchase(...)                                   │
│  │        – record_wastage(...)                                    │
│  │        – record_allowance(...)                                  │
│  │        – open_shift / close_shift                               │
│  │        – stock_count_reconcile(...)                             │
│  │    • Triggers for updated_at, audit_log, notifications          │
│  │    • Materialized views for dashboards (refreshed nightly +     │
│  │      incrementally on writes)                                   │
│  ├─ Storage (private buckets; signed URLs)                         │
│  ├─ Realtime (filtered channels per-location)                      │
│  └─ Edge Functions (Deno):                                         │
│        • generate_report (PDF/Excel via Puppeteer + SheetJS)       │
│        • notify (email/SMS via provider)                           │
│        • fdc_relay (future: e-fiscal device integration)           │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│ Observability: Sentry (frontend errors), Supabase logs (DB/Edge),  │
│ uptime monitor (BetterStack / Uptime Kuma), daily backups          │
└────────────────────────────────────────────────────────────────────┘
```

### 1.1 Layering rules (enforced in code review)

1. **No business logic in components.** Components call hooks; hooks call services; services call Supabase. Components never `from('...').insert(...)` directly.
2. **No multi-table writes from the client.** If a flow touches two or more tables, it goes through an RPC.
3. **No `any` types.** Generate types from the DB schema (`supabase gen types typescript`).
4. **No hardcoded strings the user sees.** All UI strings go through `t('...')`.
5. **No money math in JS where it can be helped.** Totals, taxes, costs computed in the DB and returned. JS only formats.

---

## 2. Tech stack and rationale

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (strict) | Domain involves money, inventory, multi-role permissions. JS-only would generate runtime bugs in production weekly |
| Bundler | Vite | Fast, standard |
| UI | React 18 + Tailwind + Framer Motion + Lucide | Matches v1 visual spec |
| Server state | TanStack Query v5 | Cache, deduping, optimistic updates, retry policy |
| UI state | Zustand | Lightweight, no boilerplate |
| Forms | React Hook Form + Zod | Same Zod schemas reused on backend Edge Functions |
| Routing | React Router v6 | Standard |
| Charts | Recharts | Matches v1 |
| Excel | SheetJS (community) | Matches v1 |
| PDF | Puppeteer in an Edge Function (HTML→PDF) | Browser PDF gen will crash on yearly reports; HTML template is also easier to design than jsPDF code |
| Backend | Supabase (Postgres 15+) | Matches v1; we lean on Postgres a lot more |
| Auth | Supabase Auth | The right way to do JWT + RLS on Supabase |
| Testing | Vitest (unit), Playwright (E2E), pgTAP or plain SQL tests for RPCs | Standard, fast |
| Lint/format | ESLint + Prettier + TypeScript strict | Standard |
| CI | GitHub Actions: typecheck, lint, test, migrate-check | Required before merge to main |
| Errors | Sentry | Browser + Edge Function source-mapped errors |
| Logs | Supabase log drain + Edge Function `console.log` with structured JSON | Searchable |
| Backups | Supabase scheduled backups + nightly `pg_dump` to private storage bucket | Two layers; restore-tested quarterly |

---

## 3. Project structure

```
asanti-erp/
├─ apps/
│  └─ web/                          # React app
│     ├─ src/
│     │  ├─ app/                    # routing, layout, providers
│     │  ├─ modules/                # feature folders
│     │  │  ├─ auth/
│     │  │  ├─ dashboard/
│     │  │  ├─ rawMaterials/
│     │  │  ├─ purchasing/
│     │  │  ├─ stock/
│     │  │  ├─ recipes/
│     │  │  ├─ menu/
│     │  │  ├─ pos/
│     │  │  ├─ kds/
│     │  │  ├─ finance/
│     │  │  ├─ team/
│     │  │  ├─ shift/
│     │  │  └─ settings/
│     │  ├─ components/             # shared UI primitives (Card3D, PinInput, etc.)
│     │  ├─ hooks/                  # shared hooks
│     │  ├─ services/               # supabase client wrappers, one file per domain
│     │  ├─ lib/                    # money.ts, dates.ts, format.ts, etc.
│     │  ├─ i18n/                   # en.json, am.json
│     │  └─ types/                  # generated supabase types + domain types
│     └─ tests/
├─ supabase/
│  ├─ migrations/                   # versioned SQL migrations
│  ├─ functions/                    # Edge Functions (Deno)
│  │  ├─ generate_report/
│  │  ├─ notify/
│  │  └─ _shared/                   # zod schemas reused with frontend
│  ├─ seed.sql
│  └─ tests/                        # SQL-based tests for RPCs
└─ .github/workflows/
```

Each module folder contains: `routes.tsx`, `pages/`, `components/`, `hooks/`, `services/`, `schemas.ts` (Zod), `types.ts`.

---

## 4. Environments

- **local** — Supabase CLI local stack, seeded sample data.
- **staging** — separate Supabase project; deploy on push to `staging` branch.
- **production** — separate Supabase project; deploy from tagged release only.

Secrets in `.env.local` (gitignored). Production secrets in Vercel/Netlify project settings, never committed.

Migrations are forward-only; never edited after merge.

---

## 5. Database design

### 5.1 Conventions

- **All money:** `numeric(14, 2)`.
- **All quantities:** `numeric(14, 4)` (raw materials can need decimals like 0.2500 kg).
- **All timestamps:** `timestamptz`, defaulting to `now()`.
- **All tables:** `id uuid primary key default gen_random_uuid()`, `created_at`, `updated_at` (updated by trigger), `location_id uuid not null references locations(id)`.
- **Soft delete:** `deleted_at timestamptz` (nullable). Active rows = `deleted_at is null`. Never use boolean `is_deleted` — `deleted_at` carries the *when* for audit. Index on `(location_id) where deleted_at is null`.
- **Enums:** Postgres `create type` instead of free text with check constraints.
- **Indexes:** every FK gets an index; composite indexes on `(location_id, status)`, `(location_id, created_at)` for hot queries.

### 5.2 Enum types

```sql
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
```

### 5.3 Schema

```sql
-- ─────────────── TENANCY & LOCATIONS ───────────────
create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text,
  tin text,                        -- Ethiopian tax id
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

-- ─────────────── USERS (Supabase auth.users is the source of truth) ───────────────
-- profiles extends auth.users 1:1
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references tenants(id),
  full_name text not null,
  phone_number text,
  role user_role not null,
  pin_hash text,                   -- bcrypt; null for owner if they don't use PIN
  status staff_status not null default 'active',
  failed_pin_attempts int not null default 0,
  locked_until timestamptz,
  security_question text,
  security_answer_hash text,       -- bcrypt
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

-- Users ↔ locations (a manager could oversee two locations)
create table user_locations (
  user_id uuid references profiles(id) on delete cascade,
  location_id uuid references locations(id) on delete cascade,
  primary key (user_id, location_id)
);

-- ─────────────── WAITERS (no login) ───────────────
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

-- ─────────────── SUPPLIERS ───────────────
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

-- ─────────────── INVENTORY ───────────────
create table raw_materials (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text not null,
  unit unit_kind not null,
  piece_weight_grams numeric(14,4),     -- only when unit='piece'
  min_stock_alert numeric(14,4) not null default 0,
  is_perishable boolean not null default false,
  shelf_life_days int,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz,
  unique (tenant_id, name) where deleted_at is null
);

-- Per-location stock (denormalized for performance, kept consistent by RPCs)
create table inventory (
  location_id uuid references locations(id),
  raw_material_id uuid references raw_materials(id),
  on_hand numeric(14,4) not null default 0,
  moving_avg_cost numeric(14,4) not null default 0,   -- WAC, in ETB per base unit
  last_counted_at timestamptz,
  updated_at timestamptz default now(),
  primary key (location_id, raw_material_id)
);

-- Full audit trail. INSERT-only.
create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  raw_material_id uuid not null references raw_materials(id),
  movement_type stock_movement_type not null,
  quantity_change numeric(14,4) not null,      -- positive in, negative out
  unit_cost numeric(14,4),
  stock_before numeric(14,4) not null,
  stock_after numeric(14,4) not null,
  ref_table text,                              -- 'orders', 'purchases', 'wastage_records', ...
  ref_id uuid,
  performed_by uuid references profiles(id),
  created_at timestamptz default now()
);
create index on stock_movements (location_id, created_at desc);
create index on stock_movements (raw_material_id, created_at desc);
create index on stock_movements (ref_table, ref_id);

-- ─────────────── PURCHASING ───────────────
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
  -- price_per_unit must always equal total_price / quantity, enforced in RPC
  notes text,
  received_at date not null default current_date,
  recorded_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- ─────────────── RECIPES ───────────────
create table recipes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text not null,
  image_url text,
  description text,
  current_version int not null default 1,
  selling_price numeric(14,2) not null default 0,
  is_published boolean not null default false,    -- replaces menu_items entirely
  menu_sort_order int default 100,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz,
  unique (tenant_id, name) where deleted_at is null
);

-- Versioned snapshot — every recipe edit bumps a version.
-- Orders reference (recipe_id, version) so historical costs stay accurate.
create table recipe_versions (
  recipe_id uuid references recipes(id) on delete cascade,
  version int not null,
  selling_price numeric(14,2) not null,
  food_cost numeric(14,2) not null,             -- computed at publish time, in ETB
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

-- Optional: modifiers (extra shot, no onion, half portion, etc.)
create table recipe_modifiers (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  name text not null,
  price_delta numeric(14,2) not null default 0,
  affects_cost boolean not null default false,
  raw_material_id uuid references raw_materials(id),
  quantity_delta numeric(14,4)
);

-- ─────────────── ORDERS ───────────────
create table tables (                              -- floor plan
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  label text not null,                             -- 'T1', 'Bar-3'
  seats int default 2,
  area text,
  is_active boolean not null default true,
  unique (location_id, label)
);

create sequence order_number_seq;

create table orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid not null references locations(id),
  shift_id uuid references shifts(id),
  order_number text not null,                      -- ORD-000123, generated from sequence in RPC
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
  recipe_version int not null,                     -- snapshot for accurate historical cost
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price numeric(14,2) not null,
  modifiers jsonb default '[]'::jsonb,             -- [{name, price_delta, ...}]
  notes text,
  subtotal numeric(14,2) not null,
  sent_to_kitchen_at timestamptz,                  -- per-item, so partial fires work
  foreign key (recipe_id, recipe_version) references recipe_versions(recipe_id, version)
);
create index on order_items (order_id);

create table order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  payment_method payment_method not null,
  bank_name text,
  reference text,                                  -- mobile money / bank transaction id
  amount numeric(14,2) not null check (amount > 0),
  created_at timestamptz default now()
);
create index on order_payments (order_id);

-- Refunds & voids — separate immutable rows, never edit paid orders
create table order_refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  amount numeric(14,2) not null,
  reason text not null,
  approved_by uuid not null references profiles(id),
  created_at timestamptz default now()
);

-- ─────────────── SHIFTS / TILL ───────────────
create table shifts (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  cashier_id uuid not null references profiles(id),
  status shift_status not null default 'open',
  opening_float numeric(14,2) not null default 0,
  declared_cash numeric(14,2),                     -- at close, what cashier counted
  expected_cash numeric(14,2),                     -- computed
  cash_variance numeric(14,2),                     -- declared - expected
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  notes text
);
create index on shifts (location_id, status);
create index on shifts (cashier_id);

-- ─────────────── FINANCE LEDGER ───────────────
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
  amount numeric(14,2) not null default 0,         -- generic amount (wastage/allowance/expense)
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
  created_at timestamptz default now()
);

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

-- ─────────────── STOCK COUNT (physical inventory) ───────────────
create table stock_counts (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references locations(id),
  performed_by uuid references profiles(id),
  status text not null check (status in ('draft','finalized')),
  started_at timestamptz default now(),
  finalized_at timestamptz
);

create table stock_count_lines (
  id uuid primary key default gen_random_uuid(),
  stock_count_id uuid not null references stock_counts(id) on delete cascade,
  raw_material_id uuid references raw_materials(id),
  system_quantity numeric(14,4) not null,
  counted_quantity numeric(14,4) not null,
  variance numeric(14,4) generated always as (counted_quantity - system_quantity) stored,
  notes text
);

-- ─────────────── NOTIFICATIONS ───────────────
create table notifications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  location_id uuid references locations(id),
  target_role user_role,                           -- broadcast to a role
  target_user_id uuid references profiles(id),     -- or to a specific user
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

-- ─────────────── AUDIT LOG ───────────────
create table audit_log (
  id bigserial primary key,
  tenant_id uuid,
  actor_id uuid,
  action text not null,                            -- 'recipe.update', 'order.refund', ...
  entity_table text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz default now()
);
create index on audit_log (entity_table, entity_id, created_at desc);
create index on audit_log (actor_id, created_at desc);
```

### 5.4 Trigger conventions

- Every table with `updated_at` gets a `set_updated_at()` BEFORE UPDATE trigger.
- Sensitive tables (`profiles`, `recipes`, `orders` for status changes, `staff_accounts`, `expenses_records` over threshold) get an `audit_log` trigger.
- Notifications inserted on: `inventory.on_hand <= raw_materials.min_stock_alert`, low stock cleared, new `orders` row, finalized `stock_counts` with variance.

### 5.5 Indexing checklist (must be in initial migration)

```sql
-- orders
create index on orders (location_id, status) where status in ('open','kitchen_sent','closed');
create index on orders (location_id, opened_at desc);
-- finance
create index on finance_records (location_id, recorded_at desc, record_type);
-- inventory hot path
create index on inventory (location_id);
-- recipe lookups in POS
create index on recipes (tenant_id, is_published) where deleted_at is null;
```

### 5.6 Materialized views for dashboards

```sql
create materialized view mv_daily_finance as
select location_id,
       date(recorded_at at time zone 'Africa/Addis_Ababa') as day,
       record_type,
       sum(revenue)   as revenue,
       sum(food_cost) as food_cost,
       sum(profit)    as profit,
       sum(vat)       as vat,
       sum(amount)    as amount,
       count(*)       as count
from finance_records
group by 1,2,3;

create unique index on mv_daily_finance (location_id, day, record_type);
```

Refresh strategy: `refresh materialized view concurrently mv_daily_finance` nightly via cron Edge Function. For "Today" KPIs the dashboard queries `finance_records` directly with index hits (cheap). For 7d/30d/90d/All Time, queries the materialized view.

---

## 6. Server-side transactional logic (Postgres RPC functions)

All money/stock-touching flows are RPCs called via `supabase.rpc(...)`. Each runs in a single transaction. Each takes the JWT's `auth.uid()` as the actor.

### 6.1 `record_purchase`

```sql
create or replace function record_purchase(
  p_location_id uuid,
  p_raw_material_id uuid,
  p_supplier_id uuid,
  p_quantity numeric,
  p_unit unit_kind,
  p_total_price numeric,
  p_received_on date,
  p_purchase_order_id uuid default null,
  p_notes text default null
) returns uuid
language plpgsql security definer as $$
declare
  v_actor uuid := auth.uid();
  v_tenant uuid;
  v_price_per_unit numeric;
  v_purchase_id uuid;
  v_stock_before numeric;
  v_stock_after numeric;
  v_old_qty numeric;
  v_old_wac numeric;
  v_new_wac numeric;
begin
  if p_quantity <= 0 or p_total_price <= 0 then
    raise exception 'Quantity and price must be positive';
  end if;

  select tenant_id into v_tenant from locations where id = p_location_id;
  if not _user_can_write(v_actor, v_tenant, p_location_id, 'purchasing') then
    raise exception 'Not authorized';
  end if;

  v_price_per_unit := p_total_price / p_quantity;

  -- Lock the inventory row to serialize against concurrent writes
  select on_hand, moving_avg_cost into v_old_qty, v_old_wac
    from inventory
    where location_id = p_location_id and raw_material_id = p_raw_material_id
    for update;

  if not found then
    insert into inventory (location_id, raw_material_id, on_hand, moving_avg_cost)
    values (p_location_id, p_raw_material_id, 0, 0);
    v_old_qty := 0; v_old_wac := 0;
  end if;

  v_stock_before := v_old_qty;
  v_stock_after  := v_old_qty + p_quantity;

  -- Moving weighted-average cost: only valid against on-hand quantity
  v_new_wac := case when v_stock_after = 0 then 0
                    else ((v_old_qty * v_old_wac) + p_total_price) / v_stock_after end;

  insert into purchases (
    tenant_id, location_id, purchase_order_id, raw_material_id, supplier_id,
    quantity, unit, total_price, price_per_unit, notes, received_at, recorded_by
  ) values (
    v_tenant, p_location_id, p_purchase_order_id, p_raw_material_id, p_supplier_id,
    p_quantity, p_unit, p_total_price, v_price_per_unit, p_notes, p_received_on, v_actor
  ) returning id into v_purchase_id;

  update inventory
    set on_hand = v_stock_after,
        moving_avg_cost = v_new_wac,
        updated_at = now()
    where location_id = p_location_id and raw_material_id = p_raw_material_id;

  insert into stock_movements (
    location_id, raw_material_id, movement_type, quantity_change, unit_cost,
    stock_before, stock_after, ref_table, ref_id, performed_by
  ) values (
    p_location_id, p_raw_material_id, 'purchase_in', p_quantity, v_price_per_unit,
    v_stock_before, v_stock_after, 'purchases', v_purchase_id, v_actor
  );

  return v_purchase_id;
end $$;
```

### 6.2 `send_to_kitchen` — deducts stock when food is cooked, not when paid

```sql
create or replace function send_to_kitchen(p_order_id uuid)
returns void
language plpgsql security definer as $$
declare
  v_actor uuid := auth.uid();
  v_location uuid;
  rec record;
  v_stock_before numeric;
  v_stock_after numeric;
  v_unit_cost numeric;
begin
  select location_id into v_location from orders where id = p_order_id for update;
  if v_location is null then raise exception 'Order not found'; end if;

  -- Aggregate raw material needs across all not-yet-sent items
  for rec in
    select ri.raw_material_id,
           sum(ri.quantity * oi.quantity) as qty_needed
    from order_items oi
    join recipe_ingredients ri
      on ri.recipe_id = oi.recipe_id and ri.version = oi.recipe_version
    where oi.order_id = p_order_id and oi.sent_to_kitchen_at is null
    group by ri.raw_material_id
  loop
    select on_hand, moving_avg_cost into v_stock_before, v_unit_cost
      from inventory
      where location_id = v_location and raw_material_id = rec.raw_material_id
      for update;

    v_stock_after := coalesce(v_stock_before, 0) - rec.qty_needed;

    if v_stock_after < 0 then
      raise exception 'Insufficient stock for raw_material %', rec.raw_material_id;
    end if;

    update inventory set on_hand = v_stock_after, updated_at = now()
      where location_id = v_location and raw_material_id = rec.raw_material_id;

    insert into stock_movements (
      location_id, raw_material_id, movement_type, quantity_change, unit_cost,
      stock_before, stock_after, ref_table, ref_id, performed_by
    ) values (
      v_location, rec.raw_material_id, 'order_deduction', -rec.qty_needed, v_unit_cost,
      v_stock_before, v_stock_after, 'orders', p_order_id, v_actor
    );
  end loop;

  update order_items set sent_to_kitchen_at = now()
    where order_id = p_order_id and sent_to_kitchen_at is null;

  update orders set status = 'kitchen_sent', kitchen_sent_at = now()
    where id = p_order_id and status = 'open';
end $$;
```

### 6.3 `confirm_payment` — writes the finance ledger; never touches stock

```sql
create or replace function confirm_payment(
  p_order_id uuid,
  p_payments jsonb,                -- [{method, amount, bank_name, reference}, ...]
  p_shift_id uuid,
  p_vat_applied boolean,
  p_discount_amount numeric default 0,
  p_discount_reason text default null
) returns void
language plpgsql security definer as $$
declare
  v_actor uuid := auth.uid();
  v_tenant uuid;
  v_location uuid;
  v_waiter uuid;
  v_subtotal numeric := 0;
  v_food_cost numeric := 0;
  v_vat numeric := 0;
  v_total numeric;
  v_paid numeric := 0;
  v_vat_rate numeric;
begin
  select o.tenant_id, o.location_id, o.waiter_id
    into v_tenant, v_location, v_waiter
    from orders o where o.id = p_order_id for update;

  if v_location is null then raise exception 'Order not found'; end if;

  -- Recompute totals from order_items using the snapshotted recipe_version
  select coalesce(sum(oi.subtotal), 0),
         coalesce(sum(rv.food_cost * oi.quantity), 0)
    into v_subtotal, v_food_cost
    from order_items oi
    join recipe_versions rv on rv.recipe_id = oi.recipe_id and rv.version = oi.recipe_version
    where oi.order_id = p_order_id;

  v_subtotal := v_subtotal - coalesce(p_discount_amount, 0);

  select vat_rate into v_vat_rate from tenants where id = v_tenant;
  v_vat := case when p_vat_applied then round(v_subtotal * v_vat_rate / 100, 2) else 0 end;
  v_total := v_subtotal + v_vat;

  -- Validate payment sum
  select coalesce(sum((p->>'amount')::numeric), 0) into v_paid
    from jsonb_array_elements(p_payments) p;

  if v_paid < v_total then
    raise exception 'Payment total % is less than order total %', v_paid, v_total;
  end if;

  -- Insert payments
  insert into order_payments (order_id, payment_method, bank_name, reference, amount)
  select p_order_id,
         (p->>'method')::payment_method,
         p->>'bank_name',
         p->>'reference',
         (p->>'amount')::numeric
    from jsonb_array_elements(p_payments) p;

  -- Finalize order
  update orders set
    status = 'paid',
    vat_applied = p_vat_applied,
    vat_amount = v_vat,
    discount_amount = coalesce(p_discount_amount, 0),
    discount_reason = p_discount_reason,
    subtotal = v_subtotal,
    total = v_total,
    shift_id = p_shift_id,
    closed_at = now()
  where id = p_order_id;

  -- Finance ledger
  insert into finance_records (
    tenant_id, location_id, record_type, order_id,
    revenue, food_cost, profit, vat, waiter_id, shift_id
  ) values (
    v_tenant, v_location, 'order_revenue', p_order_id,
    v_subtotal, v_food_cost, v_subtotal - v_food_cost, v_vat, v_waiter, p_shift_id
  );
end $$;
```

Notes on this design:
- Stock leaves on `send_to_kitchen`, money is recorded on `confirm_payment`. Cancellations after kitchen-sent flow into `wastage` (the manager picks a reason at cancel time).
- Order totals are recomputed from `order_items` in the RPC, not trusted from the client.
- Recipe food cost is read from the snapshotted version, so a recipe edit tomorrow does not change yesterday's reports.
- `for update` row locks serialize concurrent cashiers.

### 6.4 Other RPCs (same structure)

- `record_wastage(...)` — deduct stock, audit row, finance row.
- `record_allowance(...)` — deduct ingredients of the recipe version, audit, finance row.
- `record_expense(...)` — finance row only.
- `open_shift(opening_float)` and `close_shift(declared_cash)` — the latter computes `expected_cash` from this shift's cash payments minus refunds, sets `cash_variance`.
- `void_order_item(...)` — manager-approved; reverses stock if already sent to kitchen, logs to audit_log.
- `finalize_stock_count(...)` — applies variances as `count_adjustment` stock_movements per line.

---

## 7. Authentication & authorization

### 7.1 Identity model

- **Single owner per tenant**: enforce with a unique partial index `create unique index on profiles (tenant_id) where role = 'owner'`. The "no second owner" rule is a DB invariant, not a JS check.
- **Owner** signs up through Supabase Auth (email + password). On first login, **TOTP** is required (Supabase Auth supports it). A 4-digit PIN is optional convenience for subsequent device unlocks, never the only factor.
- **Staff (manager / cashier)** are created by the owner. They get an `auth.users` row with a generated random password and a phone number. Their normal login is phone + PIN via an Edge Function:
  1. Frontend POSTs `{phone, pin}` to Edge Function `staff_login`.
  2. Edge Function looks up the profile by phone, verifies `pin_hash` with bcrypt, checks lockout window.
  3. If valid, returns a Supabase Auth session via `signInWithPassword` using the stored credentials, or via `auth.admin.generateLink` for a one-time login URL exchanged client-side.
  4. The session is a real Supabase JWT with the user's role, so **RLS works the same for all users**.
- This keeps the convenience of PIN login while still being inside Supabase Auth's JWT model. No custom session table, no custom JWT signing.

### 7.2 PIN hardening

- bcrypt cost factor 10, never SHA-256.
- Per-account: `failed_pin_attempts`, `locked_until`. 5 fails → 15 min lock. Each subsequent batch of 5 doubles the lock time (15 → 30 → 60 → 120 → permanent require-owner-reset).
- Per-device cookie: rate-limit at the Edge Function level by `(phone, ip_hash)` to block credential stuffing.
- PIN must not be: 1234, 0000, repeated digits, or four-of-a-kind. Enforce on set.
- All §2.6 input rules from v1 stay: masked dots only, no toggle, no console logging, auto-advance, shake on error.
- PIN reset: owner only, from Team Management. No self-service phone-based reset (SIM swap risk).
- Owner PIN reset: requires password + TOTP.

### 7.3 Session timeout

- Frontend monitors activity events and triggers a **lock screen at 5 min idle**, identical to v1.
- Server side: JWT TTL = 1 hour, refresh token TTL = 8 hours. After 8 hours of inactivity, refresh fails and user must log in fully again.
- Lock screen unlocks via PIN; PIN is checked against the stored `pin_hash` via an Edge Function (not from the JWT), so a stolen JWT alone doesn't unlock.
- 5 wrong PINs on lock screen → forced logout AND `failed_pin_attempts` recorded in DB.

### 7.4 RLS — every table, no exceptions

Helper functions:

```sql
create or replace function auth_role() returns user_role
  language sql stable as $$
    select role from profiles where id = auth.uid()
  $$;

create or replace function auth_tenant() returns uuid
  language sql stable as $$
    select tenant_id from profiles where id = auth.uid()
  $$;

create or replace function auth_has_location(p_location uuid) returns boolean
  language sql stable as $$
    select exists (
      select 1 from user_locations
      where user_id = auth.uid() and location_id = p_location
    ) or auth_role() = 'owner'
  $$;
```

Example policies:

```sql
alter table orders enable row level security;

create policy "read orders in own locations"
  on orders for select
  using (auth_has_location(location_id));

create policy "insert orders only via RPC"
  on orders for insert
  with check (false);             -- inserts are SECURITY DEFINER through RPC only

create policy "update only open orders, never paid/cancelled"
  on orders for update
  using (
    auth_has_location(location_id)
    and status in ('open','kitchen_sent','closed')
  )
  with check (status not in ('paid','cancelled','refunded'));

create policy "no deletes"
  on orders for delete using (false);
```

The pattern across the schema:
- Read access scoped by `auth_has_location()`.
- Writes for transactional tables go through `security definer` RPCs that re-check authorization. The `with check (false)` on direct inserts forces the path.
- Reference data (raw_materials, recipes, suppliers): direct inserts/updates allowed for owner+manager, denied for cashier.
- `paid`, `cancelled`, `refunded` are immutable at the RLS layer.

### 7.5 Storage policies

All buckets are **private**. Access via signed URLs minted server-side. RLS-equivalent storage policies based on `auth.uid()` + tenant.

---

## 8. Frontend architecture

### 8.1 Service layer pattern

```ts
// services/orders.ts
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';

export const ordersService = {
  listOpen: async (locationId: string) =>
    supabase.from('orders')
      .select('*, order_items(*), waiter:waiters(full_name)')
      .eq('location_id', locationId)
      .in('status', ['open','kitchen_sent'])
      .order('opened_at', { ascending: false }),

  sendToKitchen: (orderId: string) =>
    supabase.rpc('send_to_kitchen', { p_order_id: orderId }),

  confirmPayment: (args: ConfirmPaymentInput) =>
    supabase.rpc('confirm_payment', { ... }),
};
```

Components never call Supabase directly. Hooks (`useOpenOrders`, `useConfirmPayment`) wrap services with TanStack Query.

### 8.2 State strategy

- **Server state** → TanStack Query. Stale time 30s for lists, infinite for reference data with invalidation on writes.
- **Realtime** → subscribe per-location, update Query cache via `queryClient.setQueryData` and `invalidateQueries`. Never duplicate as a parallel store.
- **Draft order in POS** → Zustand store, persisted to `sessionStorage` so a refresh doesn't lose the open ticket.
- **Modals / drawer open state** → Zustand.

### 8.3 Forms

React Hook Form + Zod. **Same Zod schema** is imported in the Edge Function for the report generator and in the staff_login function, so input validation is identical on both ends.

### 8.4 Money type

```ts
// lib/money.ts
export type ETB = number & { __brand: 'ETB' };
export const etb = (n: number): ETB => Math.round(n * 100) / 100 as ETB;
export const formatETB = (n: ETB) =>
  `ETB ${n.toLocaleString('en-ET', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
```

All money values pass through this. JS never adds numerics raw.

### 8.5 i18n

- `i18next` with `en.json` and `am.json`. Toggle from Settings, persisted per user.
- Right-to-left readiness is unnecessary; both languages are LTR.
- Dates and numbers use the active locale's formatter.

---

## 9. Design system

The v1 design system (colors, typography, 3D card formula, 3D button formula, input style, motion patterns, fonts/logo) is **preserved exactly**. It is the brand of the product and the lessons in v1's Section 1 are correct.

Implementation refinements:
- All tokens go in a `tokens.ts` and consumed by Tailwind config (`extend.colors`, `extend.boxShadow`) so they're typed and centralized.
- `Card3D`, `Button3D`, `PinInput`, `MaskedDots` are atomic components built once and reused everywhere. The "build the masked PIN once" v1 lesson is enforced as ESLint rule: PIN input outside `<PinInput>` is forbidden.
- Storybook covers every reusable component, including dark/loading/error variants.

---

## 10. Module specifications

### 10.1 Raw Materials
As v1, plus: `is_perishable`, `shelf_life_days`. Filters by category, perishable, low/out-of-stock.

### 10.2 Purchasing
- **Purchase Orders** (draft → sent → partially_received → received → cancelled). Useful when paying suppliers on terms.
- **Quick Receipt** (no PO) for petty purchases.
- "Receive PO" form pre-fills lines, allows per-line received-qty and per-line actual price, calls `record_purchase` once per received line.
- Live `Price per Unit` preview as user types.
- Supplier search shows last 3 purchases at a glance for negotiation context.

### 10.3 Stock
- Per-location view (no manual edits; only stock count adjusts).
- Shows `on_hand`, `moving_avg_cost`, days-of-supply estimate using last 14 days of consumption.
- "Start Stock Count" launches the count flow → `stock_counts` + `stock_count_lines` → `finalize_stock_count` RPC produces `count_adjustment` movements.

### 10.4 Recipe Builder
- Each save creates a new `recipe_versions` row (version = previous + 1) and snapshots ingredients into `recipe_ingredients` with that version. `recipes.current_version` is bumped.
- Live cost lookup reads `inventory.moving_avg_cost` for the selected location, not raw purchase history. Warning if no purchase exists yet.
- Margin coloring: green > 30%, yellow 10–30%, red < 10%.
- "Stock warning panel" lists low/out ingredients with link to Purchasing.
- "Publish to Menu" sets `is_published = true` — no separate `menu_items` table.
- Modifiers: a sub-section for add-ons (extra shot, sauce on side, half portion). Each modifier optionally affects cost and stock.

### 10.5 Menu
- Reads `recipes where is_published and not deleted`, ordered by `menu_sort_order`.
- Category tabs, search, image, name, price. No cost surfaced.
- Drag-to-reorder updates `menu_sort_order`.

### 10.6 POS
Flow:
1. Open order from Open Orders dashboard or `+ New Order`.
2. Order screen (left: menu board with categories and search; right: ticket). Table selection from `tables` (shows occupied tables greyed and with order #).
3. Add items, choose modifiers, set quantity, waiter (required, value = uuid), VAT toggle, optional discount (manager PIN required if > X%).
4. **Send to Kitchen** → stock deducts now (`send_to_kitchen` RPC); KDS receives via realtime.
5. Order can have items added later; each new item is sent individually.
6. **Close & Pay** → split payment modal → `confirm_payment` RPC writes payments + finance ledger + closes order.
7. Cancellations: pre-kitchen cancel = free; post-kitchen cancel requires reason (the ingredients are gone) and is logged as wastage automatically by `cancel_order` RPC.
8. **Refund / Void after payment**: manager-approved, creates `order_refunds` row, never edits the original order. Cash refund affects the open shift's expected cash.

The strictly-enforced status transitions:
```
open → kitchen_sent → closed → paid
open → cancelled                       (no kitchen impact, no finance impact)
kitchen_sent → cancelled               (auto-wastage of ingredients, no revenue)
paid → refunded                        (new immutable row; original untouched)
```

### 10.7 Kitchen Display System (KDS) — NEW
- Read-only screen for kitchen tablet. Lists `orders` where `status = 'kitchen_sent'` for this location, sorted oldest first.
- Per-item: recipe name, modifiers, quantity, age (color-coded green < 5min, yellow 5–10min, red > 10min).
- "Mark Item Ready" sets `order_items.ready_at`, optional but improves KPIs.
- "All items ready" → order auto-moves to `closed` so the cashier can take payment.

### 10.8 Shift / Till — NEW
- Cashier starts shift with opening float (e.g. ETB 500). All cash orders during the shift are linked via `orders.shift_id`.
- Close-shift screen shows: expected cash from sales, declared cash entered by cashier, variance. Variance > threshold requires manager PIN to close.
- All closed shifts are immutable. Shift report PDF can be printed/exported.

### 10.9 Finance

- Same KPI cards as v1.
- Net Profit = Revenue − Food Cost − Wastage − Allowance − Expenses, all from `finance_records`.
- Date range filter (Today / 7d / 30d / 90d / All / Custom).
- **Revenue by payment method** from `order_payments`, not from `payment_breakdown jsonb` (removed in v2 as it was a duplicate source of truth).
- VAT summary section.
- Drill-downs: clicking a KPI navigates to the underlying list.

Sub-modules: Wastage, Allowance, Expenses — all behind RPCs as in §6.

### 10.10 AI / Branded Report Generator

- Edge Function `generate_report` accepts `{ tenant_id, location_id, period, format }`, validates RLS via JWT, queries `mv_daily_finance` + supporting tables, renders an HTML template, returns:
  - **PDF**: rendered with Puppeteer. Returned as signed-URL to a temporary storage bucket file. No watermark, no "Generated by" text, matches v1 brand template.
  - **Excel**: SheetJS, 5 sheets (Summary, Orders, Expenses, Wastage, Allowance), colored headers, alternating rows.
- Preview modal fetches the HTML version inline before the "Download" final action.
- This moves PDF rendering off the browser (the v1 plan would crash on yearly reports).

### 10.11 Team Management

- **Waiters tab**: as v1, with status filter applied to POS dropdown (`active` only).
- **Staff Accounts tab**: owner-only. Creates a `profiles` row with role, generates random Supabase Auth password (never shown), sets PIN. Status toggle, PIN reset, deactivate.
- **Permissions matrix** unchanged from v1, with one addition: cashiers see Shift only when their shift is open.

### 10.12 Settings

- Tenant: business name, logo, currency, VAT rate, default low-stock threshold.
- Account: change password, change PIN, manage TOTP, update security Q&A.
- Locale: en / am.
- Notifications: per-user mute toggles.
- Backup: trigger an on-demand `pg_dump` Edge Function to private storage; restore is admin-only.

---

## 11. Critical business logic rules (revised, supersede v1 §6)

1. **Stock deduction is recipe-version-scoped and triggered at `send_to_kitchen`, not payment.** Only raw materials in the snapshotted recipe version are deducted, aggregated per material across the order.
2. **All multi-table writes go through RPCs.** Frontend `from(...).insert(...)` is forbidden on tables: `orders`, `order_items`, `order_payments`, `purchases`, `inventory`, `stock_movements`, `finance_records`, `wastage_records`, `allowance_records`, `expenses_records`. Enforced by RLS `with check (false)` on direct inserts.
3. **Money math happens in the DB.** RPCs recompute subtotal/VAT/total/food_cost from authoritative data; client-supplied totals are never trusted.
4. **`paid`, `cancelled`, `refunded` orders are immutable** at the DB layer via RLS, not just frontend.
5. **`inventory.on_hand` is updated only inside RPCs that take a row lock.** No client-side read-modify-write.
6. **PIN never rendered.** Same as v1 §2.6.
7. **No mock data.** Empty states are designed UI, not faked data.
8. **Recipe ingredient cost comes from `inventory.moving_avg_cost`**, never from a stale `recipes.food_cost` column, never from naïve average of all-time purchases.
9. **Recipe edits create a new version**; historical orders keep pointing at the version they used.
10. **VAT rate is a tenant setting**, not hardcoded; default 15%.

---

## 12. Real-time strategy

Filtered channels per location, not table-wide:

```ts
supabase.channel(`location:${locationId}:orders`)
  .on('postgres_changes', {
    event: '*', schema: 'public', table: 'orders',
    filter: `location_id=eq.${locationId}`
  }, handleOrderChange)
  .subscribe();
```

Channels:
- `location:{id}:orders` → POS, KDS, dashboard order count.
- `location:{id}:inventory` → stock pages, low-stock toasts.
- `location:{id}:finance` → dashboard KPIs.
- `user:{id}:notifications` → bell.

Connection status indicator stays as in v1 (live / reconnecting).

---

## 13. Notifications

Trigger sources:
- `inventory.on_hand <= raw_materials.min_stock_alert` → `low_stock` notification to owner+manager role at that location.
- `inventory.on_hand <= 0` → `out_of_stock`, same audience.
- New `orders` row → `new_order` to waiters (if assigned) and managers.
- Shift variance > threshold → `shift_variance` to owner.
- Stock count finalized with variance → `count_variance` to owner.
- Expense > threshold → `large_expense` to owner.

Delivery channels:
- In-app bell (always).
- Email/SMS via Edge Function `notify` for "owner" severity (configurable).

---

## 14. Observability & operations

- **Frontend errors:** Sentry, with source maps. PII scrubbed.
- **Edge Function logs:** structured JSON via `console.log(JSON.stringify({...}))`, queried in Supabase logs UI.
- **Database health:** Supabase observability dashboard; weekly review of slow queries from `pg_stat_statements`.
- **Uptime monitor:** BetterStack / Uptime Kuma checking the app URL and a `/health` Edge Function endpoint every minute.
- **Backups:** Supabase scheduled backups (default) + nightly `pg_dump` Edge Function dropping a snapshot into a private storage bucket with 30-day retention. Quarterly restore drill into staging.
- **Migration safety:** all migrations go through CI (lint + dry-run on a copy of staging) before merge. No `drop column` without a deprecation period.

---

## 15. Security posture summary

- TLS everywhere (Supabase + Vercel/Netlify).
- All user input validated by Zod on both sides.
- RLS on every table, deny-by-default.
- Secrets in env vars only; never in repo.
- Supabase **service role key** is used only in Edge Functions, never in the browser.
- Storage buckets private; signed URLs minted server-side; short TTL.
- Audit log captures owner/manager-level sensitive actions.
- Content Security Policy header set on the web app to block inline scripts and untrusted origins.
- Dependency scanning (`npm audit`, Dependabot) weekly.
- Password & PIN policies as described in §7.

---

## 16. Performance budget

- POS first interactive paint: ≤ 1.5s on a Tecno Spark-class tablet over a typical Addis 4G connection.
- Dashboard `Today` load: ≤ 600ms.
- Dashboard `All Time` load: ≤ 1500ms (relies on `mv_daily_finance`).
- POS "Add item to ticket": ≤ 100ms perceived (optimistic update).
- Payment confirmation: ≤ 800ms server time.
- Image uploads compressed client-side to ≤ 200KB at 1200px max edge before upload.
- Virtualized tables (`@tanstack/react-virtual`) for order history, stock movements, audit log.

---

## 17. Testing strategy

- **Unit (Vitest):** all `lib/`, all Zod schemas, all selectors that compute totals.
- **Integration (Vitest + Supabase local):** every RPC has a SQL-level test seeding inputs and asserting state after.
- **E2E (Playwright):** the cash-flow paths:
  - Owner sign-up + TOTP.
  - Staff PIN login + session lock.
  - POS: open order → add items → send to kitchen → close → split payment → finance row visible.
  - Stock deduction matches recipe version even after recipe edit.
  - Refund flow leaves original order immutable.
- **Migration check:** CI applies all migrations to a fresh DB then runs the test suite.
- **Coverage gate:** RPC test coverage = 100% of code paths; UI coverage > 60% statement.

---

## 18. Phased build plan

Each phase ends with deployable, demoable software. Don't skip ahead.

1. **Phase 0 — Foundation (1–2 wks)**
   Repo, Vite + TS + Tailwind + Framer Motion app shell, Supabase project, design tokens, base components (`Card3D`, `Button3D`, `PinInput`, `Modal`, `Table`), Storybook, CI (lint + typecheck + test), Sentry.

2. **Phase 1 — DB schema + RLS + auth (1–2 wks)**
   All tables from §5 in migrations, RLS for every table, `tenants` + `locations` seeded, owner sign-up + TOTP, staff PIN login Edge Function, profile management, audit_log trigger.

3. **Phase 2 — Inventory chain (1–2 wks)**
   Raw Materials, Suppliers, Purchase Orders, Quick Receipt, Stock page, Stock Count, `record_purchase` RPC, weighted-average cost.

4. **Phase 3 — Recipes + Menu (1 wk)**
   Recipe Builder with versioning, modifiers, ingredient cost via `inventory.moving_avg_cost`, publish toggle, Menu page.

5. **Phase 4 — POS + KDS + Shift (2–3 wks)**
   Tables / floor plan, open/continue/cancel orders, `send_to_kitchen` RPC, KDS, split payments, `confirm_payment` RPC, shift open/close with reconciliation, refunds.

6. **Phase 5 — Finance + sub-modules (1–2 wks)**
   Finance KPIs from ledger, Wastage, Allowance, Expenses sub-pages, VAT summary.

7. **Phase 6 — Reports (1 wk)**
   Edge Function `generate_report`, PDF via Puppeteer, Excel via SheetJS, preview modal.

8. **Phase 7 — Dashboard + realtime + notifications (1–2 wks)**
   `mv_daily_finance` materialized view + refresh cron, KPI cards, charts, top items, staff performance, recent orders, filtered realtime channels, notification bell + email notify channel.

9. **Phase 8 — Team & settings (3–5 days)**
   Waiter & staff management UI, permissions audit, settings page, locale switching (en/am).

10. **Phase 9 — Hardening (1–2 wks)**
    Accessibility audit, performance pass (Lighthouse ≥ 90), security pass (headers, CSP, dep scan), backup/restore drill, runbook, training video for staff.

---

## 19. Roadmap (post-v2)

- **Customer-facing QR menu + online order pickup** — feeds the same `orders` table with `channel = 'online'`.
- **Loyalty / customer profiles** — phone-keyed, opt-in.
- **Ethiopian Fiscal Device Communication (FDC)** — `fdc_relay` Edge Function emits each paid order to the device per ERCA spec; required above turnover thresholds.
- **Multi-location**: schema is already location-aware; the work is mostly UX (location picker in top bar, per-location dashboards, inter-location transfers via `transfer_in/out` movement types).
- **Accounting export**: scheduled CSV/Excel push to the bookkeeper compatible with Tally/Peachtree.
- **Native receipt printer + barcode scanner** support via Web Serial API for in-counter hardware.
- **Offline mode for POS** (v1 §11) — IndexedDB queue, conflict resolution at sync time, only POS module needs it.

---

## 20. Decisions deliberately kept simple for v2

These are recognised but **out of scope** until the system is in production and the owner has real data to validate against:

- FIFO costing (we use moving WAC; FIFO can be added by changing `record_purchase` and adding `inventory_lots`).
- Recipe sub-recipes (batches like "house sauce"). Workaround: treat the batch as a raw material.
- Per-table reservations and waitlist.
- Customer-facing app.
- Native mobile app (the web app is mobile-responsive).

---

*End of plan. v2 takes v1's correct visual and lessons-learned core and builds production-grade architecture, auth, transactional safety, and missing café operations features on top.*
