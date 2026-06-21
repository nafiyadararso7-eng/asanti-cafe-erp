import { z } from 'zod';

/**
 * Auth form schemas (PLan.MD §8.3). Mirrors the Edge Function schemas in
 * supabase/functions/_shared/schemas.ts — keep the two in sync.
 */
export const ownerSignInSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});
export type OwnerSignInInput = z.infer<typeof ownerSignInSchema>;

export const ownerSignUpSchema = ownerSignInSchema.extend({
  full_name: z.string().min(2, 'Enter your full name'),
});
export type OwnerSignUpInput = z.infer<typeof ownerSignUpSchema>;

export const staffLoginSchema = z.object({
  phone: z.string().min(3, 'Enter your phone number').max(32),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
});
export type StaffLoginInput = z.infer<typeof staffLoginSchema>;

export const createStaffSchema = z.object({
  full_name: z.string().min(2, 'Enter a full name').max(120),
  phone: z.string().min(3, 'Enter a phone number').max(32),
  role: z.enum(['manager', 'cashier']),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
  location_ids: z.array(z.string().uuid()).default([]),
});
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
