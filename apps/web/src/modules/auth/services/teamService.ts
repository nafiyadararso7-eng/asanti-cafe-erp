import { supabase } from '@/lib/supabase';
import type { CreateStaffInput } from '../schemas';
import type { Profile } from '../types';

const PROFILE_COLUMNS = 'id, tenant_id, full_name, phone_number, role, status, created_at';

/** Staff/team service (owner-only operations live behind Edge Functions / RLS). */
export const teamService = {
  /** Owner creates a manager/cashier via the create_staff Edge Function. */
  async createStaff(input: CreateStaffInput): Promise<string> {
    const { data, error } = await supabase.functions.invoke<{ user_id: string }>('create_staff', {
      body: input,
    });
    if (error) {
      const ctx = (error as { context?: Response }).context;
      if (ctx && typeof ctx.json === 'function') {
        try {
          const body = (await ctx.json()) as { error?: string };
          if (body?.error) throw new Error(body.error);
        } catch {
          /* fall through */
        }
      }
      throw error;
    }
    if (!data?.user_id) throw new Error('Could not create staff');
    return data.user_id;
  },

  /** List staff profiles in the tenant (RLS scopes to the caller's tenant). */
  async listStaff(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data as Profile[] | null) ?? [];
  },
};
