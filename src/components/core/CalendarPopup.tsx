'use client';

import { useLocale, useTranslations } from 'next-intl';
import { enGB } from 'react-day-picker/locale/en-GB';
import { vi } from 'react-day-picker/locale/vi';
import { Calendar } from '@/components/ui/calendar';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { Button } from './Button';

const LOCALES: Record<string, typeof vi> = { vi };
const YEARS_BACK = 80;
const YEARS_AHEAD = 15;

/** The calendar counts in midnights of the device, the clinic in `yyyy-MM-dd`. */
const toDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};
const toIso = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** With the number in digits: the library spells the Vietnamese one out, too wide for a phone. */
const monthName = (locale: string, date: Date) => {
  const name = new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
  return name[0].toUpperCase() + name.slice(1);
};

export interface CalendarPopupProps {
  /** All of them `yyyy-MM-dd`. */
  value: string;
  min?: string;
  max?: string;
  onPick: (value: string) => void;
}

/** What opens under a date box. Loaded when somebody opens it, see `DateInput`. */
export default function CalendarPopup({ value, min, max, onPick }: CalendarPopupProps) {
  const t = useTranslations('ui.date');
  const locale = useLocale();
  const today = getClinicDateString();
  const isOpen = (day: string) => (!min || day >= min) && (!max || day <= max);
  const selected = value ? toDate(value) : undefined;
  const start = value || (isOpen(today) ? today : (max && today > max ? max : min) || today);
  const year = Number(today.slice(0, 4));

  return (
    <div className="grid justify-items-center gap-1">
      <Calendar
        mode="single"
        required
        autoFocus
        fixedWeeks
        showOutsideDays
        weekStartsOn={1}
        locale={LOCALES[locale] ?? enGB}
        captionLayout="dropdown"
        formatters={{ formatMonthDropdown: (date) => monthName(locale, date) }}
        today={toDate(today)}
        selected={selected}
        defaultMonth={toDate(start)}
        startMonth={min ? toDate(min) : new Date(year - YEARS_BACK, 0)}
        endMonth={max ? toDate(max) : new Date(year + YEARS_AHEAD, 11)}
        disabled={(date) => !isOpen(toIso(date))}
        onSelect={(date) => onPick(toIso(date))}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={!isOpen(today)}
        onClick={() => onPick(today)}
      >
        {t('today')}
      </Button>
    </div>
  );
}
