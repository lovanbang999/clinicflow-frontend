import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { Link } from '@/i18n/navigation';
import type { PublicDoctor } from '../api/site';
import { bookingLink } from '../utils/links';
import { DoctorFigure } from './DoctorFigure';

/** The name opens the profile, the free time opens the booking page. */
export function DoctorCard({ doctor }: { doctor: PublicDoctor }) {
  const t = useTranslations('site.doctors');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const { id, fullName, licenseNumber, specialties, fee, nextFree } = doctor;

  return (
    <li className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-all duration-200 hover:border-primary/30 hover:shadow-card">
      <DoctorFigure doctor={doctor} sizes="(min-width: 640px) 340px, 100vw" className="h-64 bg-muted" />
      <div className="flex flex-1 flex-col p-5 md:p-5.5">
        <p className="text-[13px] font-semibold text-primary">{specialties.map(specialtyName).join(', ')}</p>
        <h3 className="mt-0.5 text-[19px] font-bold tracking-[-0.025em] text-foreground">
          <Link href={`/doctors/${id}`} className="focus-ring rounded-md hover:text-primary">
            {doctorName(fullName)}
          </Link>
        </h3>
        {licenseNumber && (
          <p className="mt-2 mb-4 text-[13px] text-muted-foreground">
            {t('license')} · <span className="whitespace-nowrap">{licenseNumber}</span>
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 border-t border-border pt-4">
          <strong className="text-[17px] font-bold tracking-[-0.02em] text-foreground">{format.money(fee)}</strong>
          {nextFree ? (
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="bg-soft text-primary hover:bg-primary hover:text-primary-foreground"
            >
              <Link href={bookingLink(id, nextFree)}>
                {t('free', { time: nextFree.startTime, day: format.dayMonth(nextFree.date) })}
              </Link>
            </Button>
          ) : (
            <span className="text-[13px] text-muted-foreground">{t('full')}</span>
          )}
        </div>
      </div>
    </li>
  );
}
