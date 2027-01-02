'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Input } from '@/components/core/Input';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import type { CalendarDoctor, Weekday } from '../api/appointments';

const DAYS: Weekday[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];
const USUAL = {
  startTime: '08:00',
  endTime: '17:00',
  breakStartTime: '12:00',
  breakEndTime: '13:30',
};
const TIMES = ['startTime', 'breakStartTime', 'breakEndTime', 'endTime'] as const;
const LABELS = {
  startTime: 'start',
  breakStartTime: 'breakStart',
  breakEndTime: 'breakEnd',
  endTime: 'end',
} as const;

/** The same hours every week. */
export function HoursForm({
  doctor,
  onClose,
  onDone,
}: {
  doctor: CalendarDoctor;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('rota');
  const tCare = useTranslations('care');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [week, setWeek] = useState(() =>
    DAYS.map((dayOfWeek) => {
      const hours = doctor.workingHours.find((day) => day.dayOfWeek === dayOfWeek);
      return {
        dayOfWeek,
        enabled: !!hours,
        startTime: hours?.startTime ?? USUAL.startTime,
        endTime: hours?.endTime ?? USUAL.endTime,
        breakStartTime: hours ? (hours.breakStartTime ?? '') : USUAL.breakStartTime,
        breakEndTime: hours ? (hours.breakEndTime ?? '') : USUAL.breakEndTime,
      };
    }),
  );
  const change = (dayOfWeek: Weekday, part: Partial<(typeof week)[number]>) =>
    setWeek((now) => now.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...part } : day)));

  const wrong = week.find((day) => {
    const times = [day.startTime, day.breakStartTime, day.breakEndTime, day.endTime].filter(
      Boolean,
    );
    return day.enabled && times.some((time, index) => index > 0 && time <= times[index - 1]);
  });

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('hours.title', { doctor: doctorName(doctor.fullName) })}
      description={t('hours.text')}
      submitLabel={tCare('save')}
      isBusy={isBusy}
      blocked={wrong && t('hours.wrong', { day: t(`days.${wrong.dayOfWeek}`) })}
      onSubmit={() =>
        run(
          () =>
            schedulesApi.bulkUpdateWorkingHours({
              doctorId: doctor.id,
              items: week.map(({ breakStartTime, breakEndTime, ...day }) => ({
                ...day,
                ...(breakStartTime && breakEndTime && { breakStartTime, breakEndTime }),
              })),
            }),
          {
            done: t('hours.saved'),
            then: () => {
              onClose();
              onDone();
            },
          },
        )
      }
    >
      <div className="grid gap-3">
        {week.map((day) => (
          <fieldset
            key={day.dayOfWeek}
            className="grid items-center gap-2 rounded-2xl bg-muted px-4 py-3 sm:grid-cols-[130px_1fr]"
          >
            <legend className="sr-only">{t(`days.${day.dayOfWeek}`)}</legend>
            <CheckField
              label={t(`days.${day.dayOfWeek}`)}
              checked={day.enabled}
              onCheckedChange={(enabled) => change(day.dayOfWeek, { enabled })}
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIMES.map((time) => (
                <label key={time} className="grid gap-1 text-sm text-muted-foreground">
                  {t(`hours.${LABELS[time]}`)}
                  <Input
                    type="time"
                    className="px-2.5 [&::-webkit-calendar-picker-indicator]:hidden"
                    disabled={!day.enabled}
                    value={day[time]}
                    onChange={(event) => change(day.dayOfWeek, { [time]: event.target.value })}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </FormDialog>
  );
}
