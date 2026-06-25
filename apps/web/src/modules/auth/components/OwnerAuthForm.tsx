import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button3D, TextField } from '@/components';
import { authService } from '../services/authService';
import { ownerSignInSchema, ownerSignUpSchema, type OwnerSignUpInput } from '../schemas';

type Mode = 'signin' | 'signup';

/**
 * Owner email + password form. Sign-up creates the Supabase Auth account; after
 * email confirmation the owner claims ownership (onboarding). The sign-up
 * control shows only when no owner profile exists yet (`canSignUp`, derived from
 * owner_exists()); once the owner is claimed it disappears permanently. TOTP
 * enrollment is offered after login but not enforced until hardening.
 */
export function OwnerAuthForm({
  onAuthed,
  canSignUp,
}: {
  onAuthed: () => void;
  canSignUp: boolean;
}) {
  const [mode, setMode] = useState<Mode>('signin');
  const [serverError, setServerError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OwnerSignUpInput>({
    // Validate against the active mode's schema so sign-in does not require
    // full_name (collected only by the sign-up form). RHF reads the latest
    // resolver each render, so toggling mode revalidates correctly.
    resolver: (mode === 'signup'
      ? zodResolver(ownerSignUpSchema)
      : zodResolver(ownerSignInSchema)) as Resolver<OwnerSignUpInput>,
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

      {canSignUp && (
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
      )}
    </form>
  );
}
