import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Modal, Button3D, TextField, PinInput } from '@/components';
import { createStaffSchema, type CreateStaffInput } from '../schemas';
import { orgService } from '../services/orgService';

/** Owner-only modal to create a manager or cashier. */
export function CreateStaffModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: orgService.listLocations,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [pinResetSignal, setPinResetSignal] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateStaffInput>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: { role: 'cashier', location_ids: [], pin: '' },
  });

  const selectedLocations = watch('location_ids');

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      // Lazy import keeps the Edge Function call out of the initial bundle.
      const { teamService } = await import('../services/teamService');
      await teamService.createStaff(values);
      reset();
      setPinResetSignal((n) => n + 1);
      onCreated();
      onClose();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not create staff');
    }
  });

  const toggleLocation = (id: string) => {
    const set = new Set(selectedLocations);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setValue('location_ids', Array.from(set), { shouldValidate: true });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add staff member"
      footer={
        <>
          <Button3D variant="ghost" onClick={onClose}>
            Cancel
          </Button3D>
          <Button3D onClick={submit} loading={isSubmitting}>
            Create
          </Button3D>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField label="Full name" error={errors.full_name?.message} {...register('full_name')} />
        <TextField
          label="Phone number"
          inputMode="tel"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-espresso-700">Role</span>
          <select
            className="h-11 rounded-lg border border-espresso-200 bg-cream-50 px-3 text-sm text-espresso-900 shadow-pin focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400"
            {...register('role')}
          >
            <option value="cashier">Cashier</option>
            <option value="manager">Manager</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-espresso-700">Locations</span>
          {(locations ?? []).map((loc) => (
            <label key={loc.id} className="flex items-center gap-2 text-sm text-espresso-700">
              <input
                type="checkbox"
                checked={selectedLocations.includes(loc.id)}
                onChange={() => toggleLocation(loc.id)}
              />
              {loc.name}
            </label>
          ))}
          {errors.location_ids && (
            <p className="text-xs text-danger-600">{errors.location_ids.message}</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-sm font-medium text-espresso-700">Set a 4-digit PIN</span>
          <Controller
            control={control}
            name="pin"
            render={({ field }) => (
              <PinInput
                onComplete={(pin) => field.onChange(pin)}
                resetSignal={pinResetSignal}
                autoFocus={false}
              />
            )}
          />
          {errors.pin && <p className="text-xs text-danger-600">{errors.pin.message}</p>}
        </div>

        {serverError && <p className="text-sm text-danger-600">{serverError}</p>}
      </form>
    </Modal>
  );
}
