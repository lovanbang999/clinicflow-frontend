import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { CaretRightIcon } from '@phosphor-icons/react/ssr';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/i18n/navigation';
import type { PublicClinic } from '@/lib/api/public-data';
import { cn } from '@/lib/utils';
import type { PublicDoctor, PublicService } from '../api/site';
import { AfterVisit } from '../components/AfterVisit';
import { BookableTests } from '../components/BookableTests';
import { BookingBar } from '../components/BookingBar';
import { ClinicHours, EmergencyNotice } from '../components/Clinic';
import { DoctorCard } from '../components/DoctorCard';
import { HowVisit } from '../components/HowVisit';
import { CARD, H2, Section, WIDTH } from '../components/layout';
import { phoneLink } from '../utils/links';

const QUESTIONS = ['insurance', 'change', 'tests', 'family', 'bring'] as const;
const DOCTORS = 3;

interface HomePageProps {
  clinic: PublicClinic | null;
  services: PublicService[] | null;
  doctors: PublicDoctor[] | null;
}

/** Whatever the backend did not answer is left out: the rest of the page still helps. */
export function HomePage({ clinic, services, doctors }: HomePageProps) {
  const t = useTranslations('site.home');
  const tBar = useTranslations('site.bar');
  const free = doctors?.filter(({ nextFree }) => nextFree) ?? [];

  return (
    <div className={cn(WIDTH, 'grid grid-cols-[minmax(0,1fr)] gap-14 pt-3.5 pb-12 md:gap-20 md:pt-5 md:pb-22')}>
      <div>
        <section className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[28px] bg-deep text-on-deep motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 md:min-h-114 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          <div className="self-center px-5.5 pt-6 pb-19 md:px-10 md:pt-11 md:pb-24">
            <h1 className="text-[36px] font-bold leading-[1.12] tracking-[-0.045em] max-[360px]:text-[32px] md:text-[34px] lg:text-[50px]">
              {t.rich('title', { calm: (words) => <span className="inline-block">{words}</span> })}
            </h1>
            <p className="mt-2.5 max-w-[30ch] text-[16px] text-on-deep/85 md:mt-4 md:text-[18px]">{t('subtitle')}</p>
          </div>
          <div className="relative h-58 max-md:order-first md:h-auto">
            <Image
              src="/images/patient/kham.jpg"
              alt={t('photo')}
              fill
              priority
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover object-[46%_25%]"
            />
          </div>
        </section>
        <div className="relative z-10 mx-3 -mt-13 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 md:mx-6">
          {doctors?.length ? (
            <BookingBar doctors={doctors} />
          ) : (
            <div className="flex rounded-3xl bg-card p-3 shadow-float dark:bg-surface">
              <Button asChild size="lg" className="flex-1">
                <Link href="/patient/book">{tBar('book')}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      <HowVisit />

      {!!services?.length && <BookableTests services={services} />}

      {free.length > 0 && (
        <Section title={t('doctors.title')} link={{ href: '/doctors', label: t('doctors.all') }}>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3.5 sm:grid-cols-3 lg:gap-5">
            {free.slice(0, DOCTORS).map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </ul>
        </Section>
      )}

      <AfterVisit />

      <section>
        {clinic && (
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-9">
            <FrontDesk className="aspect-16/10" />
            <div>
              <h2 className={cn(H2, 'mb-4.5')}>{clinic.name}</h2>
              <ClinicFacts clinic={clinic} />
            </div>
          </div>
        )}
        <EmergencyNotice />
      </section>

      <Section id="questions" title={t('questions.title')}>
        <div className={cn(CARD, 'overflow-hidden')}>
          {QUESTIONS.map((key) => (
            <details key={key} name="questions" className="group border-border not-first:border-t">
              <summary className="focus-ring flex min-h-15 cursor-pointer list-none items-center justify-between gap-4 px-5 py-2.5 text-[16px] font-semibold -outline-offset-3 hover:bg-surface [&::-webkit-details-marker]:hidden">
                {t(`questions.list.${key}.question`)}
                <Icon
                  icon={CaretRightIcon}
                  size={18}
                  className="text-muted-foreground transition-transform group-open:rotate-90"
                />
              </summary>
              <p className="max-w-[70ch] px-5 pb-5 text-muted-ink">{t(`questions.list.${key}.answer`)}</p>
            </details>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function FrontDesk({ className, isFirst }: { className?: string; isFirst?: boolean }) {
  const t = useTranslations('site.clinic');
  return (
    <Image
      src="/images/site/front-desk.jpg"
      alt={t('photo')}
      width={1200}
      height={723}
      priority={isFirst}
      sizes="(min-width: 768px) 540px, 100vw"
      className={cn('w-full rounded-3xl object-cover', className)}
    />
  );
}

function ClinicFacts({ clinic }: { clinic: PublicClinic }) {
  const t = useTranslations('site.clinic');
  return (
    <dl className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-3 gap-y-2.5 [&>dt]:text-muted-foreground">
      {clinic.address && (
        <>
          <dt>{t('address')}</dt>
          <dd>{clinic.address}</dd>
        </>
      )}
      <dt>{t('hours')}</dt>
      <dd>
        <ClinicHours clinic={clinic} />
      </dd>
      {clinic.phone && (
        <>
          <dt>{t('phone')}</dt>
          <dd>
            <a href={phoneLink(clinic.phone)} className="focus-ring rounded-md text-primary hover:underline">
              {clinic.phone}
            </a>
          </dd>
        </>
      )}
    </dl>
  );
}
