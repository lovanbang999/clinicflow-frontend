import { addClinicDays } from '@/lib/utils/clinic-date';
import type { Period } from './api/management';

export const PERIODS = ['TODAY', 'YESTERDAY', 'WEEK', 'MONTH', 'LAST_MONTH', 'YEAR', 'CUSTOM'] as const;
export type PeriodName = (typeof PERIODS)[number];

/** First and last day of a period, seen from today at the clinic. */
export function periodOf(name: Exclude<PeriodName, 'CUSTOM'>, today: string): Period {
  const monthStart = `${today.slice(0, 8)}01`;
  switch (name) {
    case 'TODAY':
      return { from: today, to: today };
    case 'YESTERDAY': {
      const day = addClinicDays(today, -1);
      return { from: day, to: day };
    }
    case 'WEEK':
      return { from: addClinicDays(today, -6), to: today };
    case 'MONTH':
      return { from: monthStart, to: today };
    case 'LAST_MONTH': {
      const to = addClinicDays(monthStart, -1);
      return { from: `${to.slice(0, 8)}01`, to };
    }
    case 'YEAR':
      return { from: `${today.slice(0, 5)}01-01`, to: today };
  }
}

const round = (value: number) => Math.round(value * 1000) / 10;

/** How much more or less than before, in percent. Null when there is nothing to compare with. */
export const changeOf = (now: number, before: number | undefined): number | null =>
  before ? round(now / before - 1) : null;

export const shareOf = (part: number, whole: number): number | null => (whole ? round(part / whole) : null);
