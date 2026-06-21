import { useEffect, useRef } from 'react';
import { useLockStore } from '../store/lockStore';

const IDLE_MS = 5 * 60 * 1000; // 5 minutes (PLan.MD §7.3)
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'pointerdown'] as const;

/**
 * Locks the app after 5 minutes of inactivity. Mounted once, only while the
 * user is authenticated. Activity resets the timer; locking is a no-op once
 * already locked.
 */
export function useIdleLock(enabled: boolean) {
  const lock = useLockStore((s) => s.lock);
  const locked = useLockStore((s) => s.locked);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const reset = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => lock(), IDLE_MS);
    };

    const onActivity = () => {
      if (!useLockStore.getState().locked) reset();
    };

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    reset();

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled, lock, locked]);
}
