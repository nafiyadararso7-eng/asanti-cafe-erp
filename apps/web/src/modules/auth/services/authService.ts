import { supabase } from '@/lib/supabase';
import type { Profile } from '../types';

const PROFILE_COLUMNS = 'id, tenant_id, full_name, phone_number, role, status, created_at';

export interface OwnerSignUpResult {
  needsEmailConfirmation: boolean;
}

/**
 * Auth service (PLan.MD §8.1). The only layer that talks to Supabase Auth /
 * RPCs / Edge Functions for authentication. Components call hooks; hooks call
 * this.
 */
export const authService = {
  // ── Owner: email + password ────────────────────────────────────────────
  async signUpOwner(email: string, password: string, fullName: string): Promise<OwnerSignUpResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    // If email confirmation is on, there is no session until the link is used.
    return { needsEmailConfirmation: data.session === null };
  },

  async signInOwner(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  /** Links the signed-in owner to their tenant (matched by owner_email). */
  async claimOwnership(fullName: string, phone?: string): Promise<void> {
    const { error } = await supabase.rpc('claim_ownership', {
      p_full_name: fullName,
      p_phone: phone ?? undefined,
    });
    if (error) throw error;
  },

  /** Anon-callable UI gate: true once the owner PROFILE exists (claim ran). */
  async ownerExists(): Promise<boolean> {
    const { data, error } = await supabase.rpc('owner_exists');
    if (error) throw error;
    return data === true;
  },

  // ── Staff: phone + PIN (via Edge Function, then OTP exchange) ─────────────
  async staffLogin(phone: string, pin: string): Promise<void> {
    const { data, error } = await supabase.functions.invoke<{ token_hash: string; email: string }>(
      'staff_login',
      { body: { phone, pin } },
    );
    if (error) {
      // Surface the Edge Function's message (locked / incorrect) when present.
      const message = await extractFunctionError(error);
      throw new Error(message);
    }
    if (!data?.token_hash) throw new Error('Login failed');

    const { error: otpErr } = await supabase.auth.verifyOtp({
      type: 'magiclink',
      token_hash: data.token_hash,
    });
    if (otpErr) throw otpErr;
  },

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },

  // ── Profile ──────────────────────────────────────────────────────────────
  async getMyProfile(): Promise<Profile | null> {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return (data as Profile | null) ?? null;
  },

  // ── PIN (lock screen / settings) ──────────────────────────────────────────
  async verifyOwnPin(pin: string): Promise<boolean> {
    const { data, error } = await supabase.rpc('verify_own_pin', { p_pin: pin });
    if (error) throw error;
    return data === true;
  },

  async changeOwnPin(oldPin: string, newPin: string): Promise<void> {
    const { error } = await supabase.rpc('change_own_pin', {
      p_old_pin: oldPin,
      p_new_pin: newPin,
    });
    if (error) throw error;
  },

  // ── TOTP (built now, enforced at hardening) ───────────────────────────────
  async enrollTotp(): Promise<{ factorId: string; qrCode: string; secret: string }> {
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    if (error) throw error;
    return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
  },

  async verifyTotpEnrollment(factorId: string, code: string): Promise<void> {
    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chErr) throw chErr;
    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code,
    });
    if (error) throw error;
  },

  async hasTotp(): Promise<boolean> {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) throw error;
    return (data.totp?.length ?? 0) > 0;
  },
};

/** Pull a human message out of a Supabase FunctionsHttpError body if possible. */
async function extractFunctionError(error: unknown): Promise<string> {
  const ctx = (error as { context?: Response }).context;
  if (ctx && typeof ctx.json === 'function') {
    try {
      const body = (await ctx.json()) as { error?: string };
      if (body?.error) return body.error;
    } catch {
      /* fall through */
    }
  }
  return error instanceof Error ? error.message : 'Login failed';
}
