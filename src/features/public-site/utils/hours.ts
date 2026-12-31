import { WEEKDAYS, type WeekdayCode } from '@/lib/weekdays';
import type { WorkingDay } from '../api/site';

export interface HoursLine {
  first: WeekdayCode;
  last: WeekdayCode;
  from: string;
  to: string;
}

/** Days in a row with the same hours become one line: "Monday to Friday, 08:00 to 17:00". */
export function hoursLines(days: readonly WorkingDay[]): HoursLine[] {
  const lines: HoursLine[] = [];
  for (const day of WEEKDAYS) {
    for (const { startTime: from, endTime: to } of days.filter(({ dayOfWeek }) => dayOfWeek === day)) {
      const before = lines.find(
        (line) => line.from === from && line.to === to && WEEKDAYS.indexOf(line.last) === WEEKDAYS.indexOf(day) - 1,
      );
      if (before) before.last = day;
      else lines.push({ first: day, last: day, from, to });
    }
  }
  return lines;
}
