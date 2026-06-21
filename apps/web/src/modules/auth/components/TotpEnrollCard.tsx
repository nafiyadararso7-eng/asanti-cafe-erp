import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button3D, PinInput, Card3D } from '@/components';
import { authService } from '../services/authService';

type Stage = 'idle' | 'enrolling' | 'verify' | 'done';

/**
 * TOTP (authenticator app) enrollment (PLan.MD §7.1). Built and wired now;
 * enforcement on owner login is deferred to Phase 9 hardening. Optional today.
 */
export function TotpEnrollCard() {
  const [stage, setStage] = useState<Stage>('idle');
  const [factorId, setFactorId] = useState('');
  const [qr, setQr] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const start = async () => {
    setError(null);
    setStage('enrolling');
    try {
      const { factorId: id, qrCode, secret: s } = await authService.enrollTotp();
      setFactorId(id);
      setQr(qrCode);
      setSecret(s);
      setStage('verify');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start enrollment');
      setStage('idle');
    }
  };

  const verify = async (code: string) => {
    setError(null);
    try {
      await authService.verifyTotpEnrollment(factorId, code);
      setStage('done');
    } catch (err) {
      setCodeError(true);
      setError(err instanceof Error ? err.message : 'Invalid code');
      setResetSignal((n) => n + 1);
      setTimeout(() => setCodeError(false), 500);
    }
  };

  return (
    <Card3D padding="md">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-success-500" />
        <div className="flex-1">
          <h3 className="font-display font-semibold text-espresso-900">
            Two-factor authentication (TOTP)
          </h3>
          <p className="mt-1 text-sm text-espresso-500">
            Optional now, required at launch. Use Google Authenticator, Authy, or similar.
          </p>

          {stage === 'idle' && (
            <div className="mt-4">
              <Button3D size="sm" onClick={start}>
                Set up authenticator
              </Button3D>
            </div>
          )}

          {stage === 'verify' && (
            <div className="mt-4 flex flex-col items-center gap-3">
              {/* qr_code is an SVG data URI from Supabase. */}
              <img src={qr} alt="TOTP QR code" className="h-44 w-44 rounded-lg bg-white p-2" />
              <p className="text-center text-xs text-espresso-400">
                Can’t scan? Enter this secret manually:
                <br />
                <span className="font-mono text-espresso-700">{secret}</span>
              </p>
              <p className="text-sm font-medium text-espresso-700">Enter the 6-digit code</p>
              <PinInput
                length={6}
                onComplete={verify}
                error={codeError}
                resetSignal={resetSignal}
              />
            </div>
          )}

          {stage === 'done' && (
            <p className="mt-4 text-sm font-medium text-success-600">
              Authenticator enrolled successfully.
            </p>
          )}

          {error && <p className="mt-3 text-sm text-danger-600">{error}</p>}
        </div>
      </div>
    </Card3D>
  );
}
