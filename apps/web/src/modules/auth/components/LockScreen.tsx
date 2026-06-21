import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Modal, PinInput, Button3D } from '@/components';
import { useAuth } from '../hooks/useAuth';
import { useLockStore } from '../store/lockStore';
import { authService } from '../services/authService';

const MAX_ATTEMPTS = 5; // 5 wrong PINs → forced logout (PLan.MD §7.3)

/**
 * Idle lock screen. Unlocks with the user's PIN, verified in the DB (never from
 * the JWT). Five wrong attempts force a full logout.
 */
export function LockScreen() {
  const { profile, signOut } = useAuth();
  const unlock = useLockStore((s) => s.unlock);
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [checking, setChecking] = useState(false);

  const handleComplete = async (pin: string) => {
    setChecking(true);
    try {
      const ok = await authService.verifyOwnPin(pin);
      if (ok) {
        setAttempts(0);
        setError(false);
        unlock();
        return;
      }
      const next = attempts + 1;
      setAttempts(next);
      setError(true);
      setResetSignal((n) => n + 1);
      setTimeout(() => setError(false), 500);
      if (next >= MAX_ATTEMPTS) {
        unlock();
        await signOut();
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <Modal open onClose={() => {}} dismissable={false} hideClose size="sm">
      <div className="flex flex-col items-center gap-5 py-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso-100 text-espresso-700">
          <Lock className="h-6 w-6" />
        </div>
        <div className="text-center">
          <h2 className="font-display text-lg font-semibold text-espresso-900">Locked</h2>
          <p className="mt-1 text-sm text-espresso-500">
            {profile?.full_name ? `Welcome back, ${profile.full_name}. ` : ''}
            Enter your PIN to continue.
          </p>
        </div>
        <PinInput
          onComplete={handleComplete}
          error={error}
          disabled={checking}
          resetSignal={resetSignal}
        />
        {attempts > 0 && (
          <p className="text-xs text-danger-600">
            Incorrect PIN. {MAX_ATTEMPTS - attempts} attempt(s) left before logout.
          </p>
        )}
        <Button3D variant="ghost" size="sm" onClick={() => void signOut()}>
          Sign out instead
        </Button3D>
      </div>
    </Modal>
  );
}
