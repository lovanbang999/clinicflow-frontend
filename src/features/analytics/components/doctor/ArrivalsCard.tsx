'use client';

import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';
import { analyticsApi } from '../../api/analytics';
import { hoursToShow, shadeOf } from '../../utils/arrivals';
import { weekdayDate } from '../../utils/weekday';
import { ReportCard } from './ReportCard';

/** Monday first, by the number JavaScript gives the day. */
const DAYS = [1, 2, 3, 4, 5, 6, 0];
const SHADES = [
  'bg-muted text-muted-foreground',
  'bg-soft text-primary',
  'bg-primary/30 text-foreground',
  'bg-primary text-primary-foreground',
];

export function ArrivalsCard() {
  const t = useTranslations('doctorWorkspace.analytics.heatmap');
  const format = useFormat();
  const days = DAYS.map((day) => ({ day, name: format.weekday(weekdayDate(day)) }));

  return (
    <ReportCard
      title={t('title')}
      hint={t('sub')}
      load={analyticsApi.getDoctorHeatmap}
      isEmpty={(matrix) => !matrix.flat().some(Boolean)}
    >
      {(matrix) => {
        const most = Math.max(...matrix.flat());
        return (
          <table className="w-full table-fixed border-separate border-spacing-1 text-center text-sm">
            <thead>
              <tr>
                <th scope="col" className="w-10 text-muted-foreground">
                  <span className="sr-only">{t('hour')}</span>
                </th>
                {days.map(({ day, name }) => (
                  <th key={day} scope="col" className="font-medium text-muted-foreground">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hoursToShow(matrix).map((hour) => (
                <tr key={hour}>
                  <th scope="row" className="pr-1 text-right font-medium text-muted-foreground tabular-nums">
                    {hour}h
                  </th>
                  {days.map(({ day, name }) => {
                    const count = matrix[hour][day];
                    return (
                      <td
                        key={day}
                        title={t('cell', { day: name, hour, count })}
                        className={cn('h-7 rounded-md font-medium tabular-nums', SHADES[shadeOf(count, most)])}
                      >
                        {count || <span className="sr-only">0</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        );
      }}
    </ReportCard>
  );
}
