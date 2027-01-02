'use client';

import { useTranslations } from 'next-intl';
import { TimeSlots } from '@/components/core/TimeSlots';
import { DateField, SelectField } from '@/components/core/fields';
import type { Slot } from '@/features/appointments/api/appointments';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import type { TimeSlot } from '@/types';

interface SlotPickerProps {
  value: Slot;
  onValueChange: (slot: Slot) => void;
  doctors: readonly { value: string; label: string }[];
}

/** Doctor, day, and the times that are still free. */
export function SlotPicker({ value, onValueChange, doctors }: SlotPickerProps) {
  const t = useTranslations('appointments.slots');
  const { doctorId, date, startTime } = value;
  const { data, isLoading } = useApiData<TimeSlot[]>(
    () =>
      doctorId && date ? schedulesApi.getAvailableSlots({ doctorId, date }) : Promise.resolve([]),
    [],
    [doctorId, date],
  );
  const free = data.filter((slot) => slot.available);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('doctor')}
          options={doctors}
          value={doctorId}
          onValueChange={(next) => onValueChange({ ...value, doctorId: next, startTime: '' })}
        />
        <DateField
          label={t('day')}
          min={getClinicDateString()}
          value={date}
          onValueChange={(next) => onValueChange({ ...value, date: next, startTime: '' })}
        />
      </div>
      <div role="radiogroup" aria-label={t('time')} aria-busy={isLoading} className="grid gap-3">
        <TimeSlots
          name="slot"
          times={free.map(({ time }) => time)}
          value={startTime}
          onValueChange={(time) => onValueChange({ ...value, startTime: time })}
          isLoading={isLoading}
          labels={{ morning: t('morning'), afternoon: t('afternoon') }}
          empty={doctorId && date && t('none')}
        />
      </div>
    </div>
  );
}
