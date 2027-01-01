'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CalendarBlankIcon,
  CaretDownIcon,
  ClockIcon,
  StethoscopeIcon,
  type Icon as Glyph,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { TimeSlot } from '@/types';
import type { BookingDoctor } from '../api/site';
import { bookingLink } from '../utils/links';
import { DoctorFigure } from './DoctorFigure';

const OPTION =
  'focus-ring rounded-xl font-semibold transition-colors enabled:hover:bg-muted disabled:font-normal disabled:text-muted-foreground disabled:line-through aria-pressed:bg-primary aria-pressed:text-primary-foreground enabled:aria-pressed:hover:bg-primary';

/** Starts with the first free time, so one press is enough to book. */
export function BookingBar({ doctors }: { doctors: BookingDoctor[] }) {
  const t = useTranslations('site.bar');
  const tUi = useTranslations('ui.states');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const [doctorId, setDoctorId] = useState((doctors.find(({ nextFree }) => nextFree) ?? doctors[0]).id);
  const doctor = doctors.find(({ id }) => id === doctorId)!;
  const [chosen, setChosen] = useState(doctor.nextFree);
  const date = chosen?.date ?? '';

  const { data, isLoading, error, refetch } = useApiData<TimeSlot[]>(
    () => (date ? schedulesApi.getAvailableSlots({ doctorId, date }) : Promise.resolve([])),
    [],
    [doctorId, date],
  );
  const isKnown = !isLoading && !error;
  const free = data.filter(({ available }) => available);
  // Somebody may have taken it since the page was written
  const startTime =
    isKnown && !free.some(({ time }) => time === chosen?.startTime) ? (free[0]?.time ?? '') : (chosen?.startTime ?? '');

  return (
    <div
      role="group"
      aria-label={t('label')}
      className="grid grid-cols-2 gap-2 rounded-3xl border border-border bg-card p-2.5 shadow-card lg:grid-cols-[1.65fr_1fr_.85fr_auto] lg:gap-0 lg:p-2 dark:bg-surface"
    >
      <Segment
        icon={StethoscopeIcon}
        label={t('doctor')}
        value={`${doctor.specialties[0] ? `${specialtyName(doctor.specialties[0])} · ` : ''}${format.money(doctor.fee)}`}
        className="max-lg:col-span-2"
        contentClassName="w-[min(430px,calc(100vw-2rem))]"
      >
        {(close) =>
          doctors.map((each) => (
            <button
              key={each.id}
              type="button"
              aria-pressed={each.id === doctorId}
              disabled={!each.nextFree}
              onClick={() => {
                setDoctorId(each.id);
                setChosen(each.nextFree);
                close();
              }}
              className={cn(OPTION, 'flex w-full items-center gap-3 py-2 pr-4 pl-2 text-left')}
            >
              <DoctorFigure doctor={each} sizes="46px" className="size-11.5 shrink-0 rounded-full" />
              <span className="min-w-0 flex-1">
                <span className="block">{each.specialties.map(specialtyName).join(', ')}</span>
                <span className="block text-sm font-normal">{doctorName(each.fullName)}</span>
              </span>
              <span className="text-sm">{each.nextFree ? format.money(each.fee) : t('full')}</span>
            </button>
          ))
        }
      </Segment>
      <Segment
        icon={CalendarBlankIcon}
        label={t('day')}
        value={date ? `${format.weekday(date)}, ${format.dayMonth(date)}` : t('full')}
        divider
        contentClassName="w-[min(460px,calc(100vw-2rem))]"
      >
        {(close) => (
          <div className="grid grid-cols-4 gap-1 sm:grid-cols-7">
            {doctor.days.map(({ date: day, isOpen }) => (
              <button
                key={day}
                type="button"
                aria-pressed={day === date}
                aria-label={format.longDate(day)}
                disabled={!isOpen}
                onClick={() => {
                  setChosen({ date: day, startTime: '' });
                  close();
                }}
                className={cn(OPTION, 'min-h-14 px-1 py-1.5')}
              >
                <span className="block text-[13px] font-medium">{format.weekday(day)}</span>
                {format.dayMonth(day)}
              </button>
            ))}
          </div>
        )}
      </Segment>
      <Segment
        icon={ClockIcon}
        label={t('time')}
        value={startTime || (isLoading && date ? '...' : t('full'))}
        divider
        contentClassName="w-[min(380px,calc(100vw-2rem))]"
        align="end"
      >
        {(close) =>
          error ? (
            <div role="alert" className="grid justify-items-start gap-3 p-3">
              <p>{t('failed')}</p>
              <Button size="sm" variant="secondary" onClick={() => void refetch()}>
                {tUi('retry')}
              </Button>
            </div>
          ) : isKnown && !free.length ? (
            <p className="p-3">{t('none')}</p>
          ) : (
            <div className="grid grid-cols-4 gap-1">
              {data.map(({ time, available }) => (
                <button
                  key={time}
                  type="button"
                  aria-pressed={time === startTime}
                  disabled={!available}
                  onClick={() => {
                    setChosen({ date, startTime: time });
                    close();
                  }}
                  className={cn(OPTION, 'min-h-11.5')}
                >
                  {time}
                </button>
              ))}
            </div>
          )
        }
      </Segment>
      <Button asChild size="lg" className="h-auto min-h-13 rounded-lg px-7 max-lg:col-span-2 lg:ml-2 lg:min-h-15.5">
        <Link
          href={bookingLink(doctorId, startTime ? { date, startTime } : null)}
          aria-label={startTime ? `${t('book')}: ${startTime}, ${format.longDate(date)}` : undefined}
        >
          {t('book')}
        </Link>
      </Button>
    </div>
  );
}

interface SegmentProps {
  icon: Glyph;
  label: string;
  value: string;
  divider?: boolean;
  className?: string;
  contentClassName: string;
  align?: 'start' | 'end';
  children: (close: () => void) => React.ReactNode;
}

function Segment({
  icon,
  label,
  value,
  divider,
  className,
  contentClassName,
  align = 'start',
  children,
}: SegmentProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        className={cn(
          'focus-ring group relative flex min-h-15.5 min-w-0 items-center gap-3 rounded-lg bg-field px-4 text-left transition-colors hover:bg-surface data-[state=open]:bg-surface lg:bg-transparent lg:hover:bg-surface dark:lg:hover:bg-muted dark:lg:data-[state=open]:bg-muted',
          divider &&
            'lg:before:absolute lg:before:top-3.5 lg:before:bottom-3.5 lg:before:left-0 lg:before:w-px lg:before:bg-border',
          className,
        )}
      >
        <Icon icon={icon} size={20} active={isOpen} className="text-primary max-sm:hidden" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] text-muted-foreground">{label}</span>
          <span className="block truncate text-[15px] font-semibold tracking-[-0.015em] text-foreground">{value}</span>
        </span>
        <Icon
          icon={CaretDownIcon}
          size={14}
          className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
        />
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={10}
        collisionPadding={16}
        aria-label={label}
        className={cn(
          'custom-scrollbar max-h-[min(26rem,var(--radix-popover-content-available-height))] overflow-y-auto rounded-3xl border border-border p-2',
          contentClassName,
        )}
      >
        {children(() => setIsOpen(false))}
      </PopoverContent>
    </Popover>
  );
}
