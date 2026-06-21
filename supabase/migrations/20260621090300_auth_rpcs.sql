-- ════════════════════════════════════════════════════════════════════════════
-- Auth RPCs — owner bootstrap, PIN policy/hashing, staff provisioning, PIN
-- verification with lockout (PLan.MD §7.1, §7.2, §10.11)
--
-- bcrypt is done in-DB via pgcrypto (crypt/gen_salt 'bf', cost 10) so it is
-- reliable and the lockout counters mutate transactionally. Edge Functions
-- orchestrate session minting (service role); these RPCs hold the secret logic.
-- ════════════════════════════════════════════════════════════════════════════

-- The configured owner email gates ownership claim (single owner per tenant).
alter table tenants add column if not exists owner_email citext;

-- ─────────────── PIN policy (§7.2) ───────────────
-- PIN must be exactly 4 digits and not trivially weak.
create or replace function validate_pin(p_pin text) returns void
language plpgsql immutable as $$
begin
  if p_pin !~ '^\d{4}$' then
    raise exception 'PIN must be exactly 4 digits' using errcode = '22023';
  end if;
  if p_pin in ('1234','0000','1111','2222','3333','4444','5555','6666','7777','8888','9999','4321') then
    raise exception 'PIN is too easy to guess' using errcode = '22023';
  end if;
  -- four-of-a-kind / repeated single digit already covered above, but guard generally
  if p_pin ~ '^(\d)\1{3}$' then
    raise exception 'PIN cannot be the same digit repeated' using errcode = '22023';
  end if;
end $$;

create or replace function hash_pin(p_pin text) returns text
language plpgsql as $$
begin
  perform validate_pin(p_pin);
  return crypt(p_pin, gen_salt('bf', 10));
end $$;

-- ─────────────── Owner bootstrap (§7.1) ───────────────
-- The first sign-in whose email matches the tenant's configured owner_email
-- claims ownership. The unique partial index guarantees no second owner.
create or replace function claim_ownership(p_full_name text, p_phone text default null)
returns uuid
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
  v_email citext;
  v_tenant uuid;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then raise exception 'No email on account'; end if;

  select id into v_tenant from tenants where owner_email = v_email limit 1;
  if v_tenant is null then
    raise exception 'This account is not configured as an owner';
  end if;

  if exists (select 1 from profiles
             where tenant_id = v_tenant and role = 'owner' and deleted_at is null) then
    -- Already claimed. If it's this same user, treat as idempotent success.
    if exists (select 1 from profiles where id = v_uid and role = 'owner') then
      return v_tenant;
    end if;
    raise exception 'Owner already exists for this tenant';
  end if;

  insert into profiles (id, tenant_id, full_name, phone_number, role, status)
  values (v_uid, v_tenant, p_full_name, p_phone, 'owner', 'active');

  insert into user_locations (user_id, location_id)
  select v_uid, id from locations where tenant_id = v_tenant
  on conflict do nothing;

  return v_tenant;
end $$;

-- ─────────────── Staff provisioning (§10.11) ───────────────
-- Called by the create_staff Edge Function AFTER it creates the auth.users row
-- (service role). Validates the PIN, hashes it, writes the profile + location
-- links. Owner-only.
create or replace function provision_staff(
  p_user_id uuid,
  p_full_name text,
  p_phone text,
  p_role user_role,
  p_pin text,
  p_location_ids uuid[]
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := auth_tenant();
  v_loc uuid;
begin
  if auth_role() <> 'owner' then
    raise exception 'Only the owner can create staff';
  end if;
  if p_role = 'owner' then
    raise exception 'Cannot provision a second owner';
  end if;

  insert into profiles (id, tenant_id, full_name, phone_number, role, pin_hash, status, created_by)
  values (p_user_id, v_tenant, p_full_name, p_phone, p_role, hash_pin(p_pin), 'active', auth.uid());

  if p_location_ids is not null then
    foreach v_loc in array p_location_ids loop
      insert into user_locations (user_id, location_id) values (p_user_id, v_loc)
      on conflict do nothing;
    end loop;
  end if;
end $$;

-- ─────────────── Staff PIN verification + lockout (§7.2) ───────────────
-- Called by the staff_login Edge Function. Returns jsonb describing the result.
-- Lockout ladder: every 5 failures → 15, 30, 60, 120 min, then permanent.
create or replace function verify_staff_pin(p_phone text, p_pin text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_profile profiles%rowtype;
  v_lock_minutes int;
  v_batch int;
begin
  select * into v_profile
  from profiles
  where phone_number = p_phone and deleted_at is null and status = 'active'
  limit 1;

  if not found then
    return jsonb_build_object('status', 'invalid');  -- do not reveal existence
  end if;

  if v_profile.locked_until is not null and v_profile.locked_until > now() then
    return jsonb_build_object('status', 'locked', 'locked_until', v_profile.locked_until);
  end if;

  if v_profile.pin_hash is not null and crypt(p_pin, v_profile.pin_hash) = v_profile.pin_hash then
    update profiles set failed_pin_attempts = 0, locked_until = null where id = v_profile.id;
    return jsonb_build_object('status', 'ok', 'user_id', v_profile.id);
  end if;

  -- Failure: increment and possibly lock.
  update profiles
    set failed_pin_attempts = failed_pin_attempts + 1
    where id = v_profile.id
    returning failed_pin_attempts into v_batch;

  if v_batch % 5 = 0 then
    v_batch := v_batch / 5;  -- 1,2,3,4,...
    if v_batch >= 5 then
      update profiles set locked_until = 'infinity' where id = v_profile.id;
      return jsonb_build_object('status', 'locked_permanent');
    end if;
    v_lock_minutes := 15 * power(2, v_batch - 1)::int;  -- 15,30,60,120
    update profiles set locked_until = now() + make_interval(mins => v_lock_minutes)
      where id = v_profile.id;
    return jsonb_build_object('status', 'locked',
      'locked_until', now() + make_interval(mins => v_lock_minutes));
  end if;

  return jsonb_build_object('status', 'invalid',
    'attempts_remaining', 5 - (v_batch % 5));
end $$;

-- ─────────────── Self-service PIN (lock screen / settings) ───────────────
-- Verify the current user's own PIN (lock-screen unlock). Hash is checked in
-- the DB, never derived from the JWT (§7.3).
create or replace function verify_own_pin(p_pin text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_hash text;
begin
  select pin_hash into v_hash from profiles where id = auth.uid() and deleted_at is null;
  if v_hash is null then return false; end if;
  return crypt(p_pin, v_hash) = v_hash;
end $$;

create or replace function change_own_pin(p_old_pin text, p_new_pin text) returns void
language plpgsql security definer set search_path = public as $$
declare v_hash text;
begin
  select pin_hash into v_hash from profiles where id = auth.uid() and deleted_at is null;
  if v_hash is not null and (crypt(p_old_pin, v_hash) <> v_hash) then
    raise exception 'Current PIN is incorrect';
  end if;
  update profiles set pin_hash = hash_pin(p_new_pin) where id = auth.uid();
end $$;

-- ─────────────── Grants ───────────────
revoke all on function validate_pin(text)               from public;
revoke all on function hash_pin(text)                   from public;
revoke all on function claim_ownership(text, text)      from public;
revoke all on function provision_staff(uuid, text, text, user_role, text, uuid[]) from public;
revoke all on function verify_staff_pin(text, text)     from public;
revoke all on function verify_own_pin(text)             from public;
revoke all on function change_own_pin(text, text)       from public;

-- Authenticated users can claim ownership and manage their own PIN.
grant execute on function claim_ownership(text, text) to authenticated;
grant execute on function verify_own_pin(text)        to authenticated;
grant execute on function change_own_pin(text, text)  to authenticated;

-- The owner calls provision_staff with their own JWT (the function re-checks
-- auth_role() = 'owner' internally); the create_staff Edge Function creates the
-- auth.users row with the service role first.
grant execute on function provision_staff(uuid, text, text, user_role, text, uuid[]) to authenticated;

-- Edge Functions (service role) orchestrate staff creation & PIN login.
grant execute on function provision_staff(uuid, text, text, user_role, text, uuid[]) to service_role;
grant execute on function verify_staff_pin(text, text) to service_role;
grant execute on function hash_pin(text)               to service_role;
