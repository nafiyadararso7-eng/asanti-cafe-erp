import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import { env } from './env';

/**
 * The single Supabase browser client. Uses the anon key + the user's JWT, so
 * RLS applies to every query (PLan.MD §7). The service role key is never used
 * in the browser.
 *
 * Typed with the generated `Database` types (PLan.MD §1.1 rule 3 — no `any`).
 * Regenerate after any migration: `supabase gen types typescript --linked`.
 */
export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
