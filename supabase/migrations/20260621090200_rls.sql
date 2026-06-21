-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security — every table, deny by default (PLan.MD §7.4, §11)
--
-- Patterns:
--   • Reads scoped by auth_has_location() (location tables) or auth_tenant()
--     (tenant reference data).
--   • Money/stock transactional tables: direct writes blocked with
--     `with check (false)` / `using (false)`; the only write path is a
--     SECURITY DEFINER RPC (Phase 2+), which bypasses RLS as table owner.
--   • Reference data (raw_materials, recipes, suppliers, ...): owner+manager
--     may write directly; cashier may not.
--   • paid / cancelled / refunded orders are immutable here, not just in the UI.
-- ════════════════════════════════════════════════════════════════════════════

-- Enable RLS on everything.
alter table tenants               enable row level security;
alter table locations             enable row level security;
alter table profiles              enable row level security;
alter table user_locations        enable row level security;
alter table waiters               enable row level security;
alter table suppliers             enable row level security;
alter table raw_materials         enable row level security;
alter table inventory             enable row level security;
alter table stock_movements       enable row level security;
alter table purchase_orders       enable row level security;
alter table purchase_order_items  enable row level security;
alter table purchases             enable row level security;
alter table recipes               enable row level security;
alter table recipe_versions       enable row level security;
alter table recipe_ingredients    enable row level security;
alter table recipe_modifiers      enable row level security;
alter table tables                enable row level security;
alter table shifts                enable row level security;
alter table orders                enable row level security;
alter table order_items           enable row level security;
alter table order_payments        enable row level security;
alter table order_refunds         enable row level security;
alter table finance_records       enable row level security;
alter table wastage_records       enable row level security;
alter table allowance_records     enable row level security;
alter table expenses_records      enable row level security;
alter table stock_counts          enable row level security;
alter table stock_count_lines     enable row level security;
alter table notifications         enable row level security;
alter table audit_log             enable row level security;

-- ─────────────── TENANCY ───────────────
create policy tenants_sel on tenants for select
  using (id = auth_tenant());
create policy tenants_upd on tenants for update
  using (id = auth_tenant() and auth_role() = 'owner')
  with check (id = auth_tenant());

create policy locations_sel on locations for select
  using (tenant_id = auth_tenant());
create policy locations_ins on locations for insert
  with check (tenant_id = auth_tenant() and auth_role() = 'owner');
create policy locations_upd on locations for update
  using (tenant_id = auth_tenant() and auth_role() = 'owner')
  with check (tenant_id = auth_tenant());

-- ─────────────── PROFILES ───────────────
-- Readable within the tenant (UI hides management screens by role). Direct
-- writes are owner-only; self-service PIN/password run through Edge Functions
-- (service role), never client updates of role/pin_hash.
create policy profiles_sel on profiles for select
  using (tenant_id = auth_tenant());
create policy profiles_upd on profiles for update
  using (tenant_id = auth_tenant() and auth_role() = 'owner')
  with check (tenant_id = auth_tenant());

create policy user_locations_sel on user_locations for select
  using (user_id = auth.uid() or auth_is_manager_or_owner());

-- ─────────────── WAITERS (reference, location-scoped) ───────────────
create policy waiters_sel on waiters for select
  using (auth_has_location(location_id));
create policy waiters_ins on waiters for insert
  with check (tenant_id = auth_tenant() and auth_is_manager_or_owner());
create policy waiters_upd on waiters for update
  using (auth_has_location(location_id) and auth_is_manager_or_owner())
  with check (tenant_id = auth_tenant());

-- ─────────────── SUPPLIERS (reference, tenant-scoped) ───────────────
create policy suppliers_sel on suppliers for select
  using (tenant_id = auth_tenant());
create policy suppliers_ins on suppliers for insert
  with check (tenant_id = auth_tenant() and auth_is_manager_or_owner());
create policy suppliers_upd on suppliers for update
  using (tenant_id = auth_tenant() and auth_is_manager_or_owner())
  with check (tenant_id = auth_tenant());

-- ─────────────── RAW MATERIALS (reference, tenant-scoped) ───────────────
create policy raw_materials_sel on raw_materials for select
  using (tenant_id = auth_tenant());
create policy raw_materials_ins on raw_materials for insert
  with check (tenant_id = auth_tenant() and auth_is_manager_or_owner());
create policy raw_materials_upd on raw_materials for update
  using (tenant_id = auth_tenant() and auth_is_manager_or_owner())
  with check (tenant_id = auth_tenant());

-- ─────────────── INVENTORY & MOVEMENTS (RPC-only writes) ───────────────
create policy inventory_sel on inventory for select
  using (auth_has_location(location_id));
create policy inventory_no_ins on inventory for insert with check (false);
create policy inventory_no_upd on inventory for update using (false);

create policy stock_movements_sel on stock_movements for select
  using (auth_has_location(location_id));
create policy stock_movements_no_ins on stock_movements for insert with check (false);

-- ─────────────── PURCHASING ───────────────
-- POs don't move stock/money until receipt, so owner+manager may manage them
-- directly. Actual receipts (`purchases`) are RPC-only.
create policy purchase_orders_sel on purchase_orders for select
  using (auth_has_location(location_id));
create policy purchase_orders_ins on purchase_orders for insert
  with check (auth_has_location(location_id) and auth_is_manager_or_owner());
create policy purchase_orders_upd on purchase_orders for update
  using (auth_has_location(location_id) and auth_is_manager_or_owner())
  with check (auth_has_location(location_id));

create policy poi_sel on purchase_order_items for select
  using (exists (select 1 from purchase_orders po
                 where po.id = purchase_order_items.purchase_order_id
                   and auth_has_location(po.location_id)));
create policy poi_ins on purchase_order_items for insert
  with check (exists (select 1 from purchase_orders po
                      where po.id = purchase_order_items.purchase_order_id
                        and auth_has_location(po.location_id)
                        and auth_is_manager_or_owner()));
create policy poi_upd on purchase_order_items for update
  using (exists (select 1 from purchase_orders po
                 where po.id = purchase_order_items.purchase_order_id
                   and auth_has_location(po.location_id)
                   and auth_is_manager_or_owner()));

create policy purchases_sel on purchases for select
  using (auth_has_location(location_id));
create policy purchases_no_ins on purchases for insert with check (false);

-- ─────────────── RECIPES (reference, tenant-scoped) ───────────────
create policy recipes_sel on recipes for select
  using (tenant_id = auth_tenant());
create policy recipes_ins on recipes for insert
  with check (tenant_id = auth_tenant() and auth_is_manager_or_owner());
create policy recipes_upd on recipes for update
  using (tenant_id = auth_tenant() and auth_is_manager_or_owner())
  with check (tenant_id = auth_tenant());

create policy recipe_versions_sel on recipe_versions for select
  using (exists (select 1 from recipes r
                 where r.id = recipe_versions.recipe_id and r.tenant_id = auth_tenant()));
create policy recipe_versions_ins on recipe_versions for insert
  with check (exists (select 1 from recipes r
                      where r.id = recipe_versions.recipe_id
                        and r.tenant_id = auth_tenant() and auth_is_manager_or_owner()));

create policy recipe_ingredients_sel on recipe_ingredients for select
  using (exists (select 1 from recipes r
                 where r.id = recipe_ingredients.recipe_id and r.tenant_id = auth_tenant()));
create policy recipe_ingredients_ins on recipe_ingredients for insert
  with check (exists (select 1 from recipes r
                      where r.id = recipe_ingredients.recipe_id
                        and r.tenant_id = auth_tenant() and auth_is_manager_or_owner()));

create policy recipe_modifiers_sel on recipe_modifiers for select
  using (exists (select 1 from recipes r
                 where r.id = recipe_modifiers.recipe_id and r.tenant_id = auth_tenant()));
create policy recipe_modifiers_ins on recipe_modifiers for insert
  with check (exists (select 1 from recipes r
                      where r.id = recipe_modifiers.recipe_id
                        and r.tenant_id = auth_tenant() and auth_is_manager_or_owner()));
create policy recipe_modifiers_upd on recipe_modifiers for update
  using (exists (select 1 from recipes r
                 where r.id = recipe_modifiers.recipe_id
                   and r.tenant_id = auth_tenant() and auth_is_manager_or_owner()));

-- ─────────────── FLOOR PLAN ───────────────
create policy tables_sel on tables for select
  using (auth_has_location(location_id));
create policy tables_ins on tables for insert
  with check (auth_has_location(location_id) and auth_is_manager_or_owner());
create policy tables_upd on tables for update
  using (auth_has_location(location_id) and auth_is_manager_or_owner());

-- ─────────────── SHIFTS (RPC-only writes: open_shift/close_shift) ───────────────
create policy shifts_sel on shifts for select
  using (auth_has_location(location_id));
create policy shifts_no_ins on shifts for insert with check (false);
create policy shifts_no_upd on shifts for update using (false);

-- ─────────────── ORDERS (RPC-only writes; immutable once finalized) ───────────────
create policy orders_sel on orders for select
  using (auth_has_location(location_id));
create policy orders_no_ins on orders for insert with check (false);
create policy orders_upd on orders for update
  using (auth_has_location(location_id) and status in ('open','kitchen_sent','closed'))
  with check (status not in ('paid','cancelled','refunded'));
create policy orders_no_del on orders for delete using (false);

create policy order_items_sel on order_items for select
  using (exists (select 1 from orders o
                 where o.id = order_items.order_id and auth_has_location(o.location_id)));
create policy order_items_no_ins on order_items for insert with check (false);
create policy order_items_no_upd on order_items for update using (false);

create policy order_payments_sel on order_payments for select
  using (exists (select 1 from orders o
                 where o.id = order_payments.order_id and auth_has_location(o.location_id)));
create policy order_payments_no_ins on order_payments for insert with check (false);

create policy order_refunds_sel on order_refunds for select
  using (exists (select 1 from orders o
                 where o.id = order_refunds.order_id and auth_has_location(o.location_id)));
create policy order_refunds_no_ins on order_refunds for insert with check (false);

-- ─────────────── FINANCE LEDGER (RPC-only writes) ───────────────
create policy finance_records_sel on finance_records for select
  using (auth_has_location(location_id));
create policy finance_records_no_ins on finance_records for insert with check (false);

create policy wastage_records_sel on wastage_records for select
  using (auth_has_location(location_id));
create policy wastage_records_no_ins on wastage_records for insert with check (false);

create policy allowance_records_sel on allowance_records for select
  using (auth_has_location(location_id));
create policy allowance_records_no_ins on allowance_records for insert with check (false);

create policy expenses_records_sel on expenses_records for select
  using (auth_has_location(location_id));
create policy expenses_records_no_ins on expenses_records for insert with check (false);

-- ─────────────── STOCK COUNT (draft client-managed; finalize via RPC) ───────────────
create policy stock_counts_sel on stock_counts for select
  using (auth_has_location(location_id));
create policy stock_counts_ins on stock_counts for insert
  with check (auth_has_location(location_id) and auth_is_manager_or_owner());
create policy stock_counts_upd on stock_counts for update
  using (auth_has_location(location_id) and auth_is_manager_or_owner());

create policy scl_sel on stock_count_lines for select
  using (exists (select 1 from stock_counts sc
                 where sc.id = stock_count_lines.stock_count_id and auth_has_location(sc.location_id)));
create policy scl_ins on stock_count_lines for insert
  with check (exists (select 1 from stock_counts sc
                      where sc.id = stock_count_lines.stock_count_id
                        and auth_has_location(sc.location_id) and auth_is_manager_or_owner()));
create policy scl_upd on stock_count_lines for update
  using (exists (select 1 from stock_counts sc
                 where sc.id = stock_count_lines.stock_count_id
                   and auth_has_location(sc.location_id) and auth_is_manager_or_owner()));

-- ─────────────── NOTIFICATIONS ───────────────
create policy notifications_sel on notifications for select
  using (
    target_user_id = auth.uid()
    or (target_role = auth_role() and (location_id is null or auth_has_location(location_id)))
  );
create policy notifications_upd on notifications for update
  using (target_user_id = auth.uid())
  with check (target_user_id = auth.uid());

-- ─────────────── AUDIT LOG (owner read-only) ───────────────
create policy audit_log_sel on audit_log for select
  using (tenant_id = auth_tenant() and auth_role() = 'owner');
