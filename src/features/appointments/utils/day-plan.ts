import type { CalendarDoctor, Weekday } from '../api/appointments';

export const DAY_START = 7 * 60;
export const DAY_END = 19 * 60;

const WEEKDAYS: Weekday[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

export const weekdayOf = (day: string): Weekday => WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];

export const addDays = (day: string, count: number): string => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

export const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export interface Rest {
  from: number;
  to: number;
  why: 'rest' | 'lunch' | 'off';
}

/** When a doctor does not see patients on one day: before, between and after work, and on leave. */
export function restsOf(
  doctor: Pick<CalendarDoctor, 'workingHours' | 'offDays' | 'breakTimes'>,
  day: string,
  [start, end]: readonly [number, number] = [DAY_START, DAY_END],
): Rest[] {
  if (doctor.offDays.some(({ offDate }) => offDate.slice(0, 10) === day)) {
    return [{ from: start, to: end, why: 'off' }];
  }
  const weekday = weekdayOf(day);
  const hours = doctor.workingHours.filter(({ dayOfWeek }) => dayOfWeek === weekday);
  if (!hours.length) return [{ from: start, to: end, why: 'rest' }];

  const from = Math.min(...hours.map(({ startTime }) => toMinutes(startTime)));
  const to = Math.max(...hours.map(({ endTime }) => toMinutes(endTime)));
  const rests: Rest[] = [
    { from: start, to: from, why: 'rest' },
    ...hours.flatMap(({ breakStartTime, breakEndTime }): Rest[] =>
      breakStartTime && breakEndTime
        ? [{ from: toMinutes(breakStartTime), to: toMinutes(breakEndTime), why: 'lunch' }]
        : [],
    ),
    ...doctor.breakTimes
      .filter(({ breakDate }) => breakDate.slice(0, 10) === day)
      .map(({ startTime, endTime }): Rest => ({ from: toMinutes(startTime), to: toMinutes(endTime), why: 'off' })),
    { from: to, to: end, why: 'rest' },
  ];
  return rests
    .map((rest) => ({ ...rest, from: Math.max(rest.from, start), to: Math.min(rest.to, end) }))
    .filter((rest) => rest.to > rest.from);
}

/** Someone is booked while the doctor is on leave. */
export const mustMove = (rests: readonly Rest[], startTime: string): boolean => {
  const at = toMinutes(startTime);
  return rests.some(({ from, to, why }) => why === 'off' && at >= from && at < to);
};
