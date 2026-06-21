import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { authService } from './services/authService';
import { AuthContext, type AuthContextValue } from './authContext';
import type { AuthStatus, Profile } from './types';

/**
 * Loads the Supabase session + profile and exposes the auth state machine.
 * Subscribes to auth changes so login/logout anywhere updates the whole app.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setProfile(null);
      setStatus('anon');
      return;
    }
    const p = await authService.getMyProfile();
    setProfile(p);
    setStatus(p ? 'authed' : 'needs_onboarding');
  }, []);

  useEffect(() => {
    void loadProfile();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setProfile(null);
        setStatus('anon');
      } else {
        void loadProfile();
      }
    });
    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setProfile(null);
    setStatus('anon');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, profile, refresh: loadProfile, signOut }),
    [status, profile, loadProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
