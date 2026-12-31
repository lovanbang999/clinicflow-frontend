import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { PublicDoctor } from '../api/site';
import { bookingLink } from '../utils/links';
import { DoctorFigure } from './DoctorFigure';
import { CARD } from './layout';

/** The name opens the profile, the free time opens the booking page. */
export function DoctorCard({ doctor }: { doctor: PublicDoctor }) {
  const t = useTranslations('site.doctors');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const { id, fullName, licenseNumber, specialties, fee, nextFree } = doctor;

  return (
    <li className={cn(CARD, 'flex flex-col overflow-hidden')}>
      <DoctorFigure doctor={doctor} sizes="(min-width: 640px) 340px, 100vw" className="h-60" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[18px] font-semibold tracking-[-0.022em]">
          <Link href={`/doctors/${id}`} className="focus-ring rounded-md hover:text-primary">
            {doctorName(fullName)}
          </Link>
        </h3>
        <p className="text-sm font-semibold text-primary">{specialties.map(specialtyName).join(', ')}</p>
        {licenseNumber && (
          <p className="mt-2 text-sm text-muted-foreground">
            {t('license')} <span className="whitespace-nowrap">{licenseNumber}</span>
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 pt-4">
          <strong className="text-[18px] font-semibold tracking-[-0.02em]">{format.money(fee)}</strong>
          {nextFree ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={bookingLink(id, nextFree)}>
                {t('free', { time: nextFree.startTime, day: format.dayMonth(nextFree.date) })}
              </Link>
            </Button>
          ) : (
            <span className="text-sm text-muted-foreground">{t('full')}</span>
          )}
        </div>
      </div>
    </li>
  );
}
