-- ════════════════════════════════════════════════════════════════════════════
-- owner_exists() — anon-callable gate for the /login Owner tab (Login Phase).
--
-- Returns true ONLY once an OWNER PROFILE row exists, i.e. after
-- claim_ownership() has run. Deliberately based on `profiles`, NOT auth.users:
-- an unclaimed or unconfirmed signup creates an auth.users row but no profile,
-- so it must NOT flip this to true.
--
-- SECURITY DEFINER because the `anon` role has no RLS read access to profiles;
-- the function returns only the boolean and leaks no row data. This is UI
-- gating only — profiles_one_owner_per_tenant remains the real single-owner
-- guarantee at the DB level.
-- ════════════════════════════════════════════════════════════════════════════
create or replace function owner_exists() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where role = 'owner' and deleted_at is null
  );
$$;

-- Lock it down, then hand EXECUTE to the anon role (login runs pre-session).
revoke all on function owner_exists() from public;
grant execute on function owner_exists() to anon, authenticated;
