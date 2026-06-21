-- ════════════════════════════════════════════════════════════════════════════
-- Functions, triggers & invariants (PLan.MD §5.4, §7.1, §7.4)
-- ════════════════════════════════════════════════════════════════════════════

-- ─────────────── updated_at maintenance (§5.4) ───────────────
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger trg_set_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on waiters
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on suppliers
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on raw_materials
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on inventory
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on purchase_orders
  for each row execute function set_updated_at();
create trigger trg_set_updated_at before update on recipes
  for each row execute function set_updated_at();

-- ─────────────── audit_log (§5.4) ───────────────
-- Generic row auditor. Logs before/after for sensitive tables. Attach per table.
create or replace function audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid;
  v_entity uuid;
  v_before jsonb;
  v_after  jsonb;
begin
  if (tg_op = 'DELETE') then
    v_before := to_jsonb(old);
    v_after  := null;
    v_entity := old.id;
    v_tenant := (to_jsonb(old)->>'tenant_id')::uuid;
  elsif (tg_op = 'UPDATE') then
    v_before := to_jsonb(old);
    v_after  := to_jsonb(new);
    v_entity := new.id;
    v_tenant := (to_jsonb(new)->>'tenant_id')::uuid;
  else  -- INSERT
    v_before := null;
    v_after  := to_jsonb(new);
    v_entity := new.id;
    v_tenant := (to_jsonb(new)->>'tenant_id')::uuid;
  end if;

  insert into audit_log (tenant_id, actor_id, action, entity_table, entity_id, before, after)
  values (v_tenant, auth.uid(), tg_table_name || '.' || lower(tg_op), tg_table_name, v_entity, v_before, v_after);

  if (tg_op = 'DELETE') then return old; else return new; end if;
end $$;

create trigger trg_audit after insert or update or delete on profiles
  for each row execute function audit_row();
create trigger trg_audit after insert or update or delete on recipes
  for each row execute function audit_row();
create trigger trg_audit after insert or update or delete on orders
  for each row execute function audit_row();

-- ─────────────── Single-owner-per-tenant invariant (§7.1) ───────────────
-- "No second owner" is a DB invariant, not a JS check.
create unique index profiles_one_owner_per_tenant
  on profiles (tenant_id) where role = 'owner' and deleted_at is null;

-- ─────────────── Auth helper functions (§7.4) ───────────────
-- SECURITY DEFINER so reading profiles inside an RLS policy does not recurse
-- through profiles' own RLS. search_path pinned for safety.
create or replace function auth_role() returns user_role
  language sql stable security definer set search_path = public as $$
    select role from profiles where id = auth.uid() and deleted_at is null
  $$;

create or replace function auth_tenant() returns uuid
  language sql stable security definer set search_path = public as $$
    select tenant_id from profiles where id = auth.uid() and deleted_at is null
  $$;

create or replace function auth_has_location(p_location uuid) returns boolean
  language sql stable security definer set search_path = public as $$
    select exists (
      select 1 from user_locations
      where user_id = auth.uid() and location_id = p_location
    ) or auth_role() = 'owner'
  $$;

-- Convenience: is the current user owner or manager (reference-data writers)?
create or replace function auth_is_manager_or_owner() returns boolean
  language sql stable security definer set search_path = public as $$
    select auth_role() in ('owner','manager')
  $$;
