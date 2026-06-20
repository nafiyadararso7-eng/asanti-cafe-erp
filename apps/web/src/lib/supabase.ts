import { createClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * The single Supabase browser client. Uses the anon key + the user's JWT, so
 * RLS applies to every query (PLan.MD §7). The service role key is never used
 * in the browser.
 *
 * Once the DB schema exists (Phase 1) this becomes
 * `createClient<Database>(...)` with generated types from
 * `supabase gen types typescript` (PLan.MD §1.1 rule 3 — no `any`).
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
