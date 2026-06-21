import { create } from 'zustand';

/**
 * Lock-screen state (PLan.MD §7.3). The app locks after 5 minutes idle; the
 * user unlocks with their PIN (verified in the DB, not from the JWT).
 */
interface LockState {
  locked: boolean;
  lock: () => void;
  unlock: () => void;
}

export const useLockStore = create<LockState>((set) => ({
  locked: false,
  lock: () => set({ locked: true }),
  unlock: () => set({ locked: false }),
}));
