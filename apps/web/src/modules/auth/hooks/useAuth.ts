import { useContext } from 'react';
import { AuthContext } from '../authContext';

/** Access the auth state machine. Must be used inside <AuthProvider>. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
