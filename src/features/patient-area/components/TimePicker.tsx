'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Skeleton } from '@/components/ui/skeleton';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';
import type { TimeSlot } from '@/types';
import type { BookableDoctor, NewTime } from '../api/types';

const NOON = '12:00';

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

const TILE =
  'relative cursor-pointer rounded-xl bg-fill font-medium transition-colors hover:bg-fill-strong has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring';
const CHOSEN = 'bg-primary text-primary-foreground hover:bg-primary';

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
    () => (doctorId && date ? schedulesApi.getAvailableSlots({ doctorId, date }) : Promise.resolve([])),
    [],
    [doctorId, date, version],
  );
  const free = data.filter(({ time, available }) => (available || time === startTime) && (!before || time < before));
  const parts = [
    { key: 'morning' as const, slots: free.filter(({ time }) => time < NOON) },
    { key: 'afternoon' as const, slots: free.filter(({ time }) => time >= NOON) },
  ].filter(({ slots }) => slots.length > 0);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium">{t('day')}</legend>
        <div className="grid grid-cols-7 gap-1.5 max-sm:grid-cols-5">
          {doctor?.days.map(({ date: day, isOpen }) => (
            <label
              key={day}
              className={cn(
                TILE,
                'grid min-h-14 place-content-center text-center',
                day === date && CHOSEN,
                !isOpen && 'cursor-not-allowed bg-transparent text-muted-foreground line-through hover:bg-transparent',
              )}
            >
              <input
                type="radio"
                name="day"
                value={day}
                disabled={!isOpen}
                checked={day === date}
                onChange={() => onDateChange(day)}
                aria-label={isOpen ? format.longDate(day) : t('closed', { day: format.longDate(day) })}
                className="sr-only"
              />
              <span aria-hidden className="text-xs">
                {format.weekday(day)}
              </span>
              <span aria-hidden>{format.dayMonth(day)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {date && (
        <fieldset aria-busy={isLoading} className="min-w-0">
          <legend className="mb-2 text-sm font-medium">{t('time')}</legend>
          {isLoading && <Skeleton className="h-24 rounded-2xl" />}
          {!isLoading && !parts.length && <p className="text-muted-foreground">{t(before ? 'noneMorning' : 'none')}</p>}
          <div className="grid gap-3">
            {!isLoading &&
              parts.map(({ key, slots }) => (
                <div key={key}>
                  <p className="mb-1.5 text-sm text-muted-foreground">{t(key)}</p>
                  <div className="flex flex-wrap gap-2">
                    {slots.map(({ time }) => (
                      <label
                        key={time}
                        className={cn(TILE, 'px-3.5 py-2 max-sm:py-2.75', time === startTime && CHOSEN)}
                      >
                        <input
                          type="radio"
                          name="time"
                          value={time}
                          checked={time === startTime}
                          onChange={() => onTimeChange(time)}
                          className="sr-only"
                        />
                        {time}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
