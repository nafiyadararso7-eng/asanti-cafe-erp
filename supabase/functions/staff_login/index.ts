// staff_login — phone + PIN → Supabase session (PLan.MD §7.1)
//
// Flow:
//   1. Validate { phone, pin }.
//   2. Best-effort IP throttle (the authoritative lockout lives in the DB).
//   3. verify_staff_pin RPC (bcrypt compare + lockout ladder, transactional).
//   4. On success, mint a one-time magic-link token via the Admin API and
//      return { token_hash, email }. The client exchanges it with
//      supabase.auth.verifyOtp({ type: 'magiclink', token_hash }) to get a real
//      Supabase JWT, so RLS works identically for staff and owner.
//
// Deployed with verify_jwt = false (the user has no session yet).
import { createClient } from 'npm:@supabase/supabase-js@2.47.10';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { staffLoginSchema } from '../_shared/schemas.ts';

// Best-effort in-memory throttle. Edge instances are ephemeral and not shared,
// so this only blunts bursts; the DB lockout in verify_staff_pin is the real
// control. A durable limiter (e.g. Upstash) can replace this in hardening.
const ipHits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;

function throttled(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt < now) {
    ipHits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (throttled(ip)) return jsonResponse({ error: 'Too many attempts. Try again shortly.' }, 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const parsed = staffLoginSchema.safeParse(body);
  if (!parsed.success) return jsonResponse({ error: 'Invalid phone or PIN' }, 400);
  const { phone, pin } = parsed.data;

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data: result, error } = await admin.rpc('verify_staff_pin', {
    p_phone: phone,
    p_pin: pin,
  });
  if (error) {
    console.error(JSON.stringify({ fn: 'staff_login', stage: 'verify', error: error.message }));
    return jsonResponse({ error: 'Login failed' }, 500);
  }

  const status = (result as { status: string }).status;
  if (status === 'locked' || status === 'locked_permanent') {
    return jsonResponse(
      { error: 'Account locked. Contact the owner.', status, ...(result as object) },
      423,
    );
  }
  if (status !== 'ok') {
    return jsonResponse({ error: 'Incorrect phone or PIN', status, ...(result as object) }, 401);
  }

  const userId = (result as { user_id: string }).user_id;

  // Resolve the staff's (synthetic) email to mint a magic-link token.
  const { data: userRes, error: userErr } = await admin.auth.admin.getUserById(userId);
  if (userErr || !userRes.user?.email) {
    console.error(JSON.stringify({ fn: 'staff_login', stage: 'getUser', error: userErr?.message }));
    return jsonResponse({ error: 'Login failed' }, 500);
  }
  const email = userRes.user.email;

  const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });
  if (linkErr || !link.properties?.hashed_token) {
    console.error(JSON.stringify({ fn: 'staff_login', stage: 'link', error: linkErr?.message }));
    return jsonResponse({ error: 'Login failed' }, 500);
  }

  return jsonResponse({ token_hash: link.properties.hashed_token, email });
});
