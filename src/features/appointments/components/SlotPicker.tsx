'use client';

import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/clinic/fields';
import { Skeleton } from '@/components/ui/skeleton';
import type { Slot } from '@/features/appointments/api/appointments';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { cn } from '@/lib/utils';
import type { TimeSlot } from '@/types';

interface SlotPickerProps {
  value: Slot;
  onValueChange: (slot: Slot) => void;
  doctors: readonly { value: string; label: string }[];
}

const NOON = '12:00';

/** Doctor, day, and the times that are still free. */
export function SlotPicker({ value, onValueChange, doctors }: SlotPickerProps) {
  const t = useTranslations('appointments.slots');
  const { doctorId, date, startTime } = value;
  const { data, isLoading } = useApiData<TimeSlot[]>(
    () => (doctorId && date ? schedulesApi.getAvailableSlots({ doctorId, date }) : Promise.resolve([])),
    [],
    [doctorId, date],
  );
  const free = data.filter((slot) => slot.available);
  const parts = [
    { key: 'morning' as const, slots: free.filter(({ time }) => time < NOON) },
    { key: 'afternoon' as const, slots: free.filter(({ time }) => time >= NOON) },
  ].filter(({ slots }) => slots.length > 0);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('doctor')}
          options={doctors}
          value={doctorId}
          onValueChange={(next) => onValueChange({ ...value, doctorId: next, startTime: '' })}
        />
        <TextField
          label={t('day')}
          type="date"
          min={getClinicDateString()}
          value={date}
          onValueChange={(next) => onValueChange({ ...value, date: next, startTime: '' })}
        />
      </div>
      <div role="radiogroup" aria-label={t('time')} aria-busy={isLoading} className="grid gap-3">
        {isLoading && <Skeleton className="h-24 rounded-2xl" />}
        {!isLoading && !parts.length && doctorId && date && (
          <p className="text-muted-foreground">{t('none')}</p>
        )}
        {!isLoading &&
          parts.map(({ key, slots }) => (
            <div key={key}>
              <p className="mb-2 text-sm text-muted-foreground">{t(key)}</p>
              <div className="flex flex-wrap gap-2">
                {slots.map(({ time }) => (
                  <label
                    key={time}
                    className={cn(
                      'relative cursor-pointer rounded-xl bg-fill px-3.5 py-2 font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
                      time === startTime && 'bg-primary text-primary-foreground',
                    )}
                  >
                    <input
                      type="radio"
                      name="slot"
                      value={time}
                      checked={time === startTime}
                      onChange={() => onValueChange({ ...value, startTime: time })}
                      className="sr-only"
                    />
                    {time}
                  </label>
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
