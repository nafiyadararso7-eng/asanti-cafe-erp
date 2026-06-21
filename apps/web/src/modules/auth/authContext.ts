import { createContext } from 'react';
import type { AuthStatus, Profile } from './types';

export interface AuthContextValue {
  status: AuthStatus;
  profile: Profile | null;
  /** Re-fetch the profile (e.g. after claiming ownership). */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
