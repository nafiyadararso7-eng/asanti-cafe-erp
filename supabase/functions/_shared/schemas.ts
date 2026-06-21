// Zod schemas for Edge Function inputs (PLan.MD §8.3).
// These mirror the frontend schemas in apps/web/src/modules/auth/schemas.ts;
// keep the two in sync until a shared cross-runtime package is extracted.
import { z } from 'npm:zod@3.24.1';

export const staffLoginSchema = z.object({
  phone: z.string().min(3).max(32),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
});
export type StaffLoginInput = z.infer<typeof staffLoginSchema>;

export const createStaffSchema = z.object({
  full_name: z.string().min(2).max(120),
  phone: z.string().min(3).max(32),
  role: z.enum(['manager', 'cashier']),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
  location_ids: z.array(z.string().uuid()).default([]),
});
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
