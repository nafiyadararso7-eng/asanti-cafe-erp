import { supabase } from '@/lib/supabase';

export interface Location {
  id: string;
  name: string;
  address: string | null;
  is_active: boolean;
}

/** Tenant org data (locations) the auth/team screens need. */
export const orgService = {
  async listLocations(): Promise<Location[]> {
    const { data, error } = await supabase
      .from('locations')
      .select('id, name, address, is_active')
      .order('name', { ascending: true });
    if (error) throw error;
    return (data as Location[] | null) ?? [];
  },
};
