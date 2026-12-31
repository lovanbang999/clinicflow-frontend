import { CLINIC_TIMEZONE } from '@/lib/utils/clinic-date';

export type DateInput = Date | string | number;
type Amount = number | string;

/** Plain `en` writes "Dec 28": the clinic wants the day first. */
const INTL_LOCALE: Record<string, string> = { vi: 'vi-VN', en: 'en-GB', 'en-XA': 'en-GB' };

const DAY = 86_400_000;
const RELATIVE_STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', DAY],
  ['hour', 3_600_000],
  ['minute', 60_000],
];

/**
 * How the clinic writes dates, times, numbers and money. Times are always the
 * clinic's, whatever the device says. Money is always Vietnamese dong. In
 * components use `useFormat`, which knows the language on screen.
 */
export function createFormats(locale: string, timeZone: string = CLINIC_TIMEZONE) {
  const intlLocale = INTL_LOCALE[locale] ?? locale;
  // Months as words, except in Vietnamese, which has one order for day and month
  const month = locale === 'vi' ? '2-digit' : 'short';

  const formatter = (options: Intl.DateTimeFormatOptions) => {
    const intl = new Intl.DateTimeFormat(intlLocale, { timeZone, hourCycle: 'h23', ...options });
    return (value: DateInput) => {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? '' : intl.format(date);
    };
  };

  const date = formatter({ day: '2-digit', month, year: 'numeric' });
  const time = formatter({ hour: '2-digit', minute: '2-digit' });
  const dayMonth = formatter({ day: '2-digit', month });
  const weekday = formatter({ weekday: 'short' });
  const monthYear = formatter({ month: 'long', year: 'numeric' });
  const numbers = new Intl.NumberFormat(intlLocale);
  const compact = new Intl.NumberFormat(intlLocale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });

  return {
    /** 28/12/2026, 28 Dec 2026 */
    date,
    /** 14:05 */
    time,
    /** 14:05, 28/12/2026 */
    dateTime: (value: DateInput) => {
      const day = date(value);
      return day && `${time(value)}, ${day}`;
    },
    /** 28/12, 28 Dec */
    dayMonth: (value: DateInput) => dayMonth(value).replace('-', '/'),
    /** Thứ Hai, 28/12/2026 */
    longDate: formatter({ weekday: 'long', day: '2-digit', month, year: 'numeric' }),
    /** T2, Mon. Browsers and the server shorten the Vietnamese word differently. */
    weekday: (value: DateInput) => (locale === 'vi' ? weekday(value).replace(/^\D+(?=\d)/, 'T') : weekday(value)),
    /** Tháng 12 năm 2026, December 2026. Always a heading or a label. */
    monthYear: (value: DateInput) => {
      const text = monthYear(value);
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    number: (value: Amount) => numbers.format(Number(value)),
    /** 1.250.000 đ, 1,250,000 đ */
    money: (amount: Amount) => `${numbers.format(Number(amount))}\u00a0đ`,
    /** 1,2 Tr đ, 1.3M đ. For charts and tiles only. */
    shortMoney: (amount: Amount) => `${compact.format(Number(amount))}\u00a0đ`,
    /** "5 minutes ago". Older than a week gives the date. */
    ago: (value: DateInput, now: DateInput = Date.now()) => {
      const passed = new Date(value).getTime() - new Date(now).getTime();
      if (Math.abs(passed) > 7 * DAY) return date(value);
      const relative = new Intl.RelativeTimeFormat(intlLocale, { numeric: 'auto' });
      const [unit, size] = RELATIVE_STEPS.find(([, step]) => Math.abs(passed) >= step) ?? ['second', Infinity];
      return relative.format(size === Infinity ? 0 : Math.round(passed / size), unit);
    },
  };
}

export type Formats = ReturnType<typeof createFormats>;

/** The browser's own time zone: for days picked on a calendar, which are local midnights. */
export const LOCAL_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
