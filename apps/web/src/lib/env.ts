/**
 * Typed, validated access to Vite env vars. Fail fast at startup if a required
 * public var is missing rather than getting a cryptic runtime error later.
 *
 * Only `VITE_`-prefixed vars are exposed to the browser. The Supabase service
 * role key is NEVER here — it lives only in Edge Functions (PLan.MD §15).
 */
interface AppEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
  sentryDsn: string | undefined;
  appEnv: 'local' | 'staging' | 'production';
}

function required(name: string, value: string | undefined): string {
  if (!value || value.length === 0) {
    // Surfaced loudly in dev; CI build will catch a missing var too.
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env: AppEnv = {
  supabaseUrl: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: required('VITE_SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY),
  sentryDsn: import.meta.env.VITE_SENTRY_DSN,
  appEnv: (import.meta.env.VITE_APP_ENV as AppEnv['appEnv']) ?? 'local',
};
