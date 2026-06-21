import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button3D, TextField } from '@/components';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';

interface OnboardingForm {
  full_name: string;
  phone: string;
}

/**
 * Shown when a user is signed in but has no profile. The configured owner email
 * claims ownership here; anyone else is told they're not set up as an owner.
 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const { refresh, signOut } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingForm>();

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await authService.claimOwnership(values.full_name, values.phone || undefined);
      await refresh();
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not complete setup');
    }
  });

  return (
    <AuthShell title="Finish owner setup" subtitle="Confirm your details to activate the account">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register('full_name', { required: 'Enter your full name' })}
        />
        <TextField
          label="Phone number (optional)"
          inputMode="tel"
          autoComplete="tel"
          {...register('phone')}
        />
        {serverError && <p className="text-sm text-danger-600">{serverError}</p>}
        <Button3D type="submit" loading={isSubmitting} fullWidth>
          Activate account
        </Button3D>
        <button
          type="button"
          className="text-center text-sm text-espresso-500 hover:text-espresso-800"
          onClick={() => void signOut()}
        >
          Sign out
        </button>
      </form>
    </AuthShell>
  );
}
