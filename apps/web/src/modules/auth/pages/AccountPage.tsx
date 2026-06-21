import { useState } from 'react';
import { Card3D, Button3D, PinInput } from '@/components';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { TotpEnrollCard } from '../components/TotpEnrollCard';

/** Account settings for Phase 1: change PIN + TOTP enrollment. */
export function AccountPage() {
  const { profile } = useAuth();
  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-xl font-semibold text-espresso-900">Account</h1>

      <Card3D padding="md">
        <h3 className="font-display font-semibold text-espresso-900">Profile</h3>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-espresso-500">Name</dt>
          <dd className="text-espresso-900">{profile?.full_name}</dd>
          <dt className="text-espresso-500">Role</dt>
          <dd className="capitalize text-espresso-900">{profile?.role}</dd>
          <dt className="text-espresso-500">Phone</dt>
          <dd className="text-espresso-900">{profile?.phone_number ?? '—'}</dd>
        </dl>
      </Card3D>

      <ChangePinCard />

      {profile?.role === 'owner' && <TotpEnrollCard />}
    </div>
  );
}

function ChangePinCard() {
  const [oldPin, setOldPin] = useState<string | null>(null);
  const [stage, setStage] = useState<'old' | 'new'>('old');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const handleOld = (pin: string) => {
    setOldPin(pin);
    setStage('new');
    setResetSignal((n) => n + 1);
  };

  const handleNew = async (newPin: string) => {
    setError(null);
    try {
      await authService.changeOwnPin(oldPin ?? '', newPin);
      setDone(true);
      setStage('old');
      setOldPin(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change PIN');
      setStage('old');
      setResetSignal((n) => n + 1);
    }
  };

  return (
    <Card3D padding="md">
      <h3 className="font-display font-semibold text-espresso-900">Change PIN</h3>
      <p className="mt-1 text-sm text-espresso-500">
        {stage === 'old' ? 'Enter your current PIN' : 'Enter a new 4-digit PIN'}
      </p>
      <div className="mt-4 flex flex-col items-center gap-3">
        <PinInput
          onComplete={stage === 'old' ? handleOld : handleNew}
          resetSignal={resetSignal}
          autoFocus={false}
        />
        {done && <p className="text-sm text-success-600">PIN updated.</p>}
        {error && <p className="text-sm text-danger-600">{error}</p>}
        <Button3D
          variant="ghost"
          size="sm"
          onClick={() => {
            setStage('old');
            setOldPin(null);
            setError(null);
            setDone(false);
            setResetSignal((n) => n + 1);
          }}
        >
          Reset
        </Button3D>
      </div>
    </Card3D>
  );
}
