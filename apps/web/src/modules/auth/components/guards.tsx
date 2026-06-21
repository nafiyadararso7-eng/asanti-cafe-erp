import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-100 text-espresso-400">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  );
}

/** Gate that requires an authenticated profile. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'anon') return <Navigate to="/login" replace />;
  if (status === 'needs_onboarding') return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

/** Gate that additionally requires one of the given roles. */
export function RoleGuard({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { status, profile } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status !== 'authed' || !profile) return <Navigate to="/login" replace />;
  if (!roles.includes(profile.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
