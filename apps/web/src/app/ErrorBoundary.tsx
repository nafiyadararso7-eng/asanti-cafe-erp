import * as Sentry from '@sentry/react';
import { type ReactNode } from 'react';
import { Card3D, Button3D } from '@/components';

/**
 * Top-level error boundary. Catches render errors, reports to Sentry, and shows
 * a branded fallback instead of a white screen (PLan.MD §14).
 */
export function ErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <Sentry.ErrorBoundary
      fallback={({ resetError }) => (
        <div className="flex min-h-screen items-center justify-center p-6">
          <Card3D padding="lg" className="max-w-md text-center">
            <h1 className="font-display text-xl font-semibold text-espresso-900">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-espresso-600">
              The error has been reported. Try reloading this screen.
            </p>
            <div className="mt-5 flex justify-center">
              <Button3D onClick={resetError}>Reload</Button3D>
            </div>
          </Card3D>
        </div>
      )}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
}
