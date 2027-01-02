import { useLocale, useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { WEEKDAYS, weekdayName } from '@/lib/weekdays';
import type { PublicDoctor, WorkingDay } from '../api/site';
import { Crumb } from '../components/Crumb';
import { DoctorFigure } from '../components/DoctorFigure';
import { DoctorTimes } from '../components/DoctorTimes';
import { PageTitle, Section, SubPage } from '../components/layout';

export function DoctorPage({ doctor }: { doctor: PublicDoctor }) {
  const t = useTranslations('site.doctor');
  const tNav = useTranslations('site.nav');
  const tClinic = useTranslations('site.clinic');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const specialties = doctor.specialties.map(specialtyName);

  return (
    <SubPage>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        {/* On a phone the free times come right after the name */}
        <div className="grid-cols-[minmax(0,1fr)] gap-11 max-lg:contents lg:grid">
          <div className="max-lg:-order-2">
            <Crumb href="/doctors" label={tNav('doctors')} />
            <div className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-end sm:gap-7.5">
              <DoctorFigure
                doctor={doctor}
                sizes="(min-width: 640px) 240px, 104px"
                className="h-31 rounded-2xl sm:h-67 sm:rounded-3xl"
              />
              <div className="sm:pb-3">
                <PageTitle title={doctorName(doctor.fullName)}>{specialties[0]}</PageTitle>
              </div>
            </div>
          </div>
          <Section title={t('treats')}>
            <p className="max-w-[62ch] text-[16px]">{specialties.join(', ')}.</p>
            {doctor.services.length > 0 && (
              <p className="mt-2 max-w-[62ch] text-[16px] text-muted-ink">
                {t('services')}: {doctor.services.map(({ name }) => name).join(', ')}.
              </p>
            )}
          </Section>
          <Section title={t('hours')}>
            <Week days={doctor.workingHours} />
          </Section>
          {doctor.licenseNumber && (
            <Section title={t('license')}>
              <p className="text-[16px]">
                {tClinic('sampleNumber', { number: doctor.licenseNumber })}
              </p>
            </Section>
          )}
        </div>
        <Surface as="aside" padding="none" className="p-5.5 max-lg:-order-1 lg:sticky lg:top-22">
          <p className="text-sm text-muted-foreground">{t('fee')}</p>
          <p className="text-[32px] font-bold leading-tight tracking-[-0.04em]">
            {format.money(doctor.fee)}
          </p>
          <DoctorTimes doctor={doctor} />
        </Surface>
      </div>
    </SubPage>
  );
}

function Week({ days }: { days: WorkingDay[] }) {
  const t = useTranslations('site.hours');
  const locale = useLocale();
  return (
    <Surface
      as="ul"
      padding="none"
      className="grid grid-cols-[minmax(0,1fr)] px-4.5 py-1.5 md:grid-cols-7 md:px-2 md:py-4.5"
    >
      {WEEKDAYS.map((day) => {
        const hours = days.filter(({ dayOfWeek }) => dayOfWeek === day);
        return (
          <li
            key={day}
            className="flex justify-between gap-3 border-border py-2.5 not-first:border-t md:block md:px-1 md:py-0 md:text-center md:not-first:border-t-0 md:not-first:border-l"
          >
            <span className="font-semibold md:mb-1 md:block md:text-sm">
              {weekdayName(locale, day)}
            </span>
            <span className="text-sm text-muted-foreground">
              {hours.length
                ? hours.map(({ startTime, endTime }) => (
                    <span key={startTime} className="block">
                      {t('range', { from: startTime, to: endTime })}
                    </span>
                  ))
                : t('closed')}
            </span>
          </li>
        );
      })}
    </Surface>
  );
}
