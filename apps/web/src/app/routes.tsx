import { type ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import {
  RequireAuth,
  RoleGuard,
  AppLayout,
  LoginPage,
  OnboardingPage,
  HomePage,
  TeamPage,
  AccountPage,
  useAuth,
} from '@/modules/auth';

/**
 * App routes. Phase 1 ships the auth flow + an authenticated shell. Module
 * routes (inventory, recipes, POS, …) mount under AppLayout as later phases
 * land per PLan.MD §3.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <RedirectIfAuthed>
            <LoginPage />
          </RedirectIfAuthed>
        }
      />
      <Route path="/onboarding" element={<OnboardingPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<HomePage />} />
        <Route
          path="team"
          element={
            <RoleGuard roles={['owner']}>
              <TeamPage />
            </RoleGuard>
          }
        />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/** Keep authenticated users off the login page. */
function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'authed') return <Navigate to="/" replace />;
  if (status === 'needs_onboarding') return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
