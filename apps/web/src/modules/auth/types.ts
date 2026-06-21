export type UserRole = 'owner' | 'manager' | 'cashier';
export type StaffStatus = 'active' | 'inactive';

/** A row from `profiles` (the subset the app reads). */
export interface Profile {
  id: string;
  tenant_id: string;
  full_name: string;
  phone_number: string | null;
  role: UserRole;
  status: StaffStatus;
  created_at: string;
}

/** Auth state machine for the whole app. */
export type AuthStatus =
  | 'loading' // resolving the session on boot
  | 'anon' // no session
  | 'needs_onboarding' // signed in but no profile yet (owner must claim)
  | 'authed'; // signed in with a profile
