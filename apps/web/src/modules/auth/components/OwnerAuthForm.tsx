import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button3D, TextField } from '@/components';
import { authService } from '../services/authService';
import { ownerSignUpSchema, type OwnerSignUpInput } from '../schemas';

type Mode = 'signin' | 'signup';

/**
 * Owner email + password form. Sign-up creates the Supabase Auth account; the
 * caller then claims ownership (onboarding). TOTP enrollment is offered after
 * login but not enforced until hardening (per the chosen Phase 1 scope).
 */
export function OwnerAuthForm({ onAuthed }: { onAuthed: () => void }) {
  const [mode, setMode] = useState<Mode>('signin');
  const [serverError, setServerError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OwnerSignUpInput>({
    resolver: zodResolver(ownerSignUpSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setInfo(null);
    try {
      if (mode === 'signup') {
        const { needsEmailConfirmation } = await authService.signUpOwner(
          values.email,
          values.password,
          values.full_name,
        );
        if (needsEmailConfirmation) {
          setInfo('Check your email to confirm your account, then sign in.');
          setMode('signin');
          return;
        }
      } else {
        await authService.signInOwner(values.email, values.password);
      }
      onAuthed();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Authentication failed');
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {mode === 'signup' && (
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register('full_name')}
        />
      )}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
        error={errors.password?.message}
        {...register('password')}
      />

      {info && <p className="text-sm text-success-600">{info}</p>}
      {serverError && <p className="text-sm text-danger-600">{serverError}</p>}

      <Button3D type="submit" loading={isSubmitting} fullWidth>
        {mode === 'signup' ? 'Create owner account' : 'Sign in'}
      </Button3D>

      <button
        type="button"
        className="text-center text-sm text-espresso-500 hover:text-espresso-800"
        onClick={() => {
          setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
          setServerError(null);
          setInfo(null);
        }}
      >
        {mode === 'signin'
          ? 'First time? Create the owner account'
          : 'Already have an account? Sign in'}
      </button>
    </form>
  );
}
