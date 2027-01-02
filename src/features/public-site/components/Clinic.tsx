import { useLocale, useTranslations } from 'next-intl';
import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { Icon } from '@/components/core/Icon';
import type { PublicClinic } from '@/lib/api/public-data';
import { weekdayName } from '@/lib/weekdays';
import type { WorkingDay } from '../api/site';
import { hoursLines } from '../utils/hours';

/** "Monday to Friday, 08:00 to 17:00", one line for each different day. */
export function Hours({ days }: { days: readonly WorkingDay[] }) {
  const t = useTranslations('site.hours');
  const locale = useLocale();
  const lines = hoursLines(days);
  if (!lines.length) return t('unknown');
  return lines.map(({ first, last, from, to }) => (
    <span key={first + from} className="block">
      {first === last
        ? t('day', { day: weekdayName(locale, first), from, to })
        : t('days', {
            first: weekdayName(locale, first),
            last: weekdayName(locale, last),
            from,
            to,
          })}
    </span>
  ));
}

export function ClinicHours({ clinic }: { clinic: PublicClinic }) {
  const { openDays = [], openTime, closeTime } = clinic;
  const days = openTime && closeTime ? openDays : [];
  return (
    <Hours
      days={days.map((dayOfWeek) => ({ dayOfWeek, startTime: openTime!, endTime: closeTime! }))}
    />
  );
}

export function EmergencyNotice() {
  const t = useTranslations('site.clinic');
  return (
    <div className="mt-4 flex items-center gap-3.5 rounded-3xl border border-destructive/20 bg-destructive-soft px-5 py-4 text-[14.5px] text-destructive max-sm:items-start">
      <Icon icon={WarningCircleIcon} active size={22} className="shrink-0" />
      <p>
        <b className="font-semibold">{t('emergency')}.</b> {t('emergencyText')}
      </p>
    </div>
  );
}
