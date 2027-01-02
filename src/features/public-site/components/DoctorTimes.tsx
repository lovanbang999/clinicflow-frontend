'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/core/Button';
import { InlineError } from '@/components/core/InlineError';
import { OptionButton } from '@/components/core/OptionButton';
import { Skeleton } from '@/components/ui/skeleton';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import type { TimeSlot } from '@/types';
import type { BookingDoctor } from '../api/site';
import { bookingLink } from '../utils/links';

const SHOWN_DAYS = 3;
const SHOWN_TIMES = 8;

/** The next days this doctor works. A time opens the booking page with it filled in. */
export function DoctorTimes({
  doctor,
}: {
  doctor: Pick<BookingDoctor, 'id' | 'days' | 'nextFree'>;
}) {
  const t = useTranslations('site.doctor');
  const tBar = useTranslations('site.bar');
  const tUi = useTranslations('ui.states');
  const format = useFormat();
  const from = doctor.nextFree?.date ?? '';
  const days = doctor.days
    .filter(({ date, isOpen }) => isOpen && date >= from)
    .slice(0, SHOWN_DAYS);
  const [date, setDate] = useState(days[0]?.date ?? '');
  const { data, isLoading, error, refetch } = useApiData<TimeSlot[]>(
    () =>
      date ? schedulesApi.getAvailableSlots({ doctorId: doctor.id, date }) : Promise.resolve([]),
    [],
    [doctor.id, date],
  );
  const free = data.filter(({ available }) => available);

  return (
    <div>
      {days.length > 0 && (
        <>
          <p className="mt-3.5 mb-2 text-sm text-muted-ink">{t('freeTimes')}</p>
          <div role="group" aria-label={t('day')} className="grid grid-cols-3 gap-1.5">
            {days.map(({ date: day }) => (
              <OptionButton
                key={day}
                variant="soft"
                selected={day === date}
                aria-label={format.longDate(day)}
                onClick={() => setDate(day)}
                className="px-1 py-2"
              >
                <span className="block text-sm font-medium">{format.weekday(day)}</span>
                {format.dayMonth(day)}
              </OptionButton>
            ))}
          </div>
        </>
      )}
      <div className="my-3" aria-busy={isLoading}>
        {isLoading ? (
          <Skeleton className="h-22 rounded-xl" />
        ) : error ? (
          <div className="grid justify-items-start gap-3">
            <InlineError>{tBar('failed')}</InlineError>
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              {tUi('retry')}
            </Button>
          </div>
        ) : free.length ? (
          <>
            <div className="grid grid-cols-4 gap-2">
              {free.slice(0, SHOWN_TIMES).map(({ time }) => (
                <Link
                  key={time}
                  href={bookingLink(doctor.id, { date, startTime: time })}
                  className="focus-ring rounded-xl bg-field py-2.5 text-center font-semibold transition-colors hover:bg-soft hover:text-primary"
                >
                  {time}
                </Link>
              ))}
            </div>
            {free.length > SHOWN_TIMES && (
              <p className="mt-2 text-sm text-muted-foreground">
                {t('moreTimes', { count: free.length - SHOWN_TIMES })}
              </p>
            )}
          </>
        ) : (
          <p className="text-muted-ink">{tBar('none')}</p>
        )}
      </div>
      <Button asChild size="lg" className="mt-1 w-full">
        <Link href={bookingLink(doctor.id)}>{t('book')}</Link>
      </Button>
      <p className="mt-3 text-sm text-muted-ink">{t('free')}</p>
    </div>
  );
}
