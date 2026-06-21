// create_staff — owner creates a manager/cashier (PLan.MD §7.1, §10.11)
//
// Flow:
//   1. Authenticate the caller from their JWT and confirm role = 'owner'.
//   2. Create the staff auth.users row with the service role (random password,
//      email pre-confirmed, synthetic email derived from phone).
//   3. Call provision_staff with the OWNER's JWT so auth.uid() = owner; the RPC
//      validates the PIN, hashes it (bcrypt), writes the profile + location links.
//
// Deployed with verify_jwt = true (owner must be signed in).
import { createClient } from 'npm:@supabase/supabase-js@2.47.10';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { createStaffSchema } from '../_shared/schemas.ts';

// Synthetic email for PIN-only staff (never receives mail; login is by PIN).
const staffEmail = (phone: string) => `${phone.replace(/\D/g, '')}@staff.asanti.local`;

function randomPassword(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return jsonResponse({ error: 'Not authenticated' }, 401);

  const url = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  // Caller-scoped client (owner's JWT) — used for authz checks and the RPC.
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) return jsonResponse({ error: 'Not authenticated' }, 401);

  const { data: me, error: meErr } = await userClient
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single();
  if (meErr || me?.role !== 'owner') {
    return jsonResponse({ error: 'Only the owner can create staff' }, 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }
  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid input', issues: parsed.error.flatten() }, 400);
  }
  const { full_name, phone, role, pin, location_ids } = parsed.data;

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Create the auth user (service role).
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: staffEmail(phone),
    password: randomPassword(),
    email_confirm: true,
    user_metadata: { full_name, role },
  });
  if (createErr || !created.user) {
    return jsonResponse({ error: createErr?.message ?? 'Could not create staff account' }, 400);
  }

  // Write the profile + location links as the owner (provision_staff re-checks).
  const { error: provErr } = await userClient.rpc('provision_staff', {
    p_user_id: created.user.id,
    p_full_name: full_name,
    p_phone: phone,
    p_role: role,
    p_pin: pin,
    p_location_ids: location_ids,
  });
  if (provErr) {
    // Roll back the orphaned auth user so the operation is all-or-nothing.
    await admin.auth.admin.deleteUser(created.user.id);
    return jsonResponse({ error: provErr.message }, 400);
  }

  return jsonResponse({ user_id: created.user.id }, 201);
});
