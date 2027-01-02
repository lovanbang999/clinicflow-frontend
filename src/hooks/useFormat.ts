import { useMemo } from 'react';
import { useLocale } from 'next-intl';
import { CLINIC_TIMEZONE } from '@/lib/utils/clinic-date';
import { createFormats, LOCAL_TIMEZONE, type Formats } from '@/lib/format';

/** Dates, times, numbers and money in the language on screen. */
export function useFormat(timeZone: string = CLINIC_TIMEZONE): Formats {
  const locale = useLocale();
  return useMemo(() => createFormats(locale, timeZone), [locale, timeZone]);
}

/** For days picked on a calendar, which are midnights of the device and not of the clinic. */
export const useCalendarFormat = (): Formats => useFormat(LOCAL_TIMEZONE);
