import { useState } from 'react';
import { Button3D, TextField, PinInput } from '@/components';
import { authService } from '../services/authService';
import { staffLoginSchema } from '../schemas';

/**
 * Staff login: phone, then 4-digit PIN. PIN entry auto-submits on the 4th
 * digit. Lockout messaging comes from the Edge Function / DB (PLan.MD §7.2).
 */
export function StaffPinForm({ onAuthed }: { onAuthed: () => void }) {
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pinError, setPinError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const handleComplete = async (pin: string) => {
    const parsed = staffLoginSchema.safeParse({ phone, pin });
    if (!parsed.success) {
      setPhoneError('Enter your phone number');
      return;
    }
    setPhoneError(null);
    setServerError(null);
    setSubmitting(true);
    try {
      await authService.staffLogin(phone, pin);
      onAuthed();
    } catch (err) {
      setPinError(true);
      setServerError(err instanceof Error ? err.message : 'Login failed');
      setResetSignal((n) => n + 1);
      setTimeout(() => setPinError(false), 500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <TextField
        label="Phone number"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0911 234567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={phoneError ?? undefined}
      />
      <div>
        <p className="mb-3 text-center text-sm font-medium text-espresso-700">Enter your PIN</p>
        <PinInput
          onComplete={handleComplete}
          error={pinError}
          disabled={submitting}
          resetSignal={resetSignal}
          autoFocus={false}
        />
      </div>
      {serverError && <p className="text-center text-sm text-danger-600">{serverError}</p>}
      {submitting && (
        <Button3D loading fullWidth disabled>
          Signing in…
        </Button3D>
      )}
    </div>
  );
}
