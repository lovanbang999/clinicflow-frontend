'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { TimeSlots } from '@/components/core/TimeSlots';
import { ChoiceTile } from '@/components/core/ChoiceTile';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import type { TimeSlot } from '@/types';
import type { BookableDoctor, NewTime } from '../api/types';

/**
 * Keeps a time for whoever is still filling in the form. It is let go when they
 * choose another one or leave; after a while the backend lets it go by itself.
 */
export function useHeldTime() {
  const held = useRef<(NewTime & { patientProfileId: string }) | null>(null);

  const letGo = useCallback(() => {
    const last = held.current;
    held.current = null;
    if (last) void schedulesApi.releaseSlot(last).catch(() => undefined);
  }, []);

  const hold = useCallback(
    async (time: NewTime & { patientProfileId: string }) => {
      letGo();
      await schedulesApi.reserveSlot(time);
      held.current = time;
    },
    [letGo],
  );
  /** Booked: there is nothing left to let go. */
  const forget = useCallback(() => {
    held.current = null;
  }, []);

  useEffect(() => letGo, [letGo]);
  return { hold, letGo, forget };
}

interface TimePickerProps {
  doctor: BookableDoctor | undefined;
  date: string;
  startTime: string;
  onDateChange: (date: string) => void;
  onTimeChange: (startTime: string) => void;
  /** Only times before this one, for tests on an empty stomach. */
  before?: string;
  /** Changes when the times have to be read again. */
  version?: number;
}

/** One of the next days, then one of the times that are still free. */
export function TimePicker({
  doctor,
  date,
  startTime,
  onDateChange,
  onTimeChange,
  before,
  version = 0,
}: TimePickerProps) {
  const t = useTranslations('portalBooking.time');
  const format = useFormat();
  const doctorId = doctor?.id;
  const { data, isLoading } = useApiData<TimeSlot[]>(
    () =>
      doctorId && date ? schedulesApi.getAvailableSlots({ doctorId, date }) : Promise.resolve([]),
    [],
    [doctorId, date, version],
  );
  const free = data.filter(
    ({ time, available }) => (available || time === startTime) && (!before || time < before),
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium">{t('day')}</legend>
        <div className="grid grid-cols-7 gap-1.5 max-sm:grid-cols-5">
          {doctor?.days.map(({ date: day, isOpen }) => (
            <ChoiceTile
              key={day}
              look="day"
              name="day"
              value={day}
              disabled={!isOpen}
              checked={day === date}
              onChange={() => onDateChange(day)}
              aria-label={
                isOpen ? format.longDate(day) : t('closed', { day: format.longDate(day) })
              }
            >
              <span aria-hidden className="text-xs">
                {format.weekday(day)}
              </span>
              <span aria-hidden>{format.dayMonth(day)}</span>
            </ChoiceTile>
          ))}
        </div>
      </fieldset>
      {date && (
        <fieldset aria-busy={isLoading} className="min-w-0">
          <legend className="mb-2 text-sm font-medium">{t('time')}</legend>
          <TimeSlots
            name="time"
            times={free.map(({ time }) => time)}
            value={startTime}
            onValueChange={onTimeChange}
            isLoading={isLoading}
            labels={{ morning: t('morning'), afternoon: t('afternoon') }}
            empty={t(before ? 'noneMorning' : 'none')}
          />
        </fieldset>
      )}
    </div>
  );
}
