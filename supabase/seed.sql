-- ════════════════════════════════════════════════════════════════════════════
-- Seed — Asanti Café & Restaurant (PLan.MD §4)
-- Idempotent: safe to run repeatedly (supabase db reset / db push --seed).
--
-- Creates the single tenant + its first location with fixed UUIDs so the
-- frontend and Edge Functions can reference them. The OWNER PROFILE is NOT
-- seeded here — the owner signs up via Supabase Auth, then `claim_ownership`
-- links them to this tenant (matched by owner_email).
-- ════════════════════════════════════════════════════════════════════════════

insert into tenants (id, name, legal_name, tin, vat_rate, currency, default_locale, owner_email)
values (
  '00000000-0000-0000-0000-000000000001',
  'Asanti Café & Restaurant',
  'Asanti cafe',
  null,                                  -- TIN: none for now
  15.00,
  'ETB',
  'en',
  'nafiyadararso7@gmail.com'             -- the owner email that may claim ownership
)
on conflict (id) do update
  set name = excluded.name,
      legal_name = excluded.legal_name,
      vat_rate = excluded.vat_rate,
      owner_email = excluded.owner_email;

insert into locations (id, tenant_id, name, address, timezone, is_active)
values (
  '00000000-0000-0000-0000-000000000101',
  '00000000-0000-0000-0000-000000000001',
  'Main Branch',
  'furi, shagar city',
  'Africa/Addis_Ababa',
  true
)
on conflict (id) do update
  set name = excluded.name,
      address = excluded.address;
