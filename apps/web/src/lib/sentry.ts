import * as Sentry from '@sentry/react';
import { env } from './env';

/**
 * Initialize Sentry for source-mapped browser error tracking (PLan.MD §14).
 * No-op when no DSN is configured (e.g. local dev) so the app still boots.
 * PII is scrubbed via `sendDefaultPii: false`.
 */
export function initSentry(): void {
  if (!env.sentryDsn) return;

  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.appEnv,
    sendDefaultPii: false,
    tracesSampleRate: env.appEnv === 'production' ? 0.2 : 1.0,
    integrations: [Sentry.browserTracingIntegration()],
  });
}
