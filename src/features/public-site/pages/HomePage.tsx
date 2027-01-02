import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  CaretRightIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  StethoscopeIcon,
} from '@phosphor-icons/react/ssr';
import { Surface } from '@/components/core/Surface';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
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
import { H2_HOME, Section, WIDTH } from '../components/layout';
import { isOpenOn } from '../utils/hours';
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
  const specialties = new Set(doctors?.flatMap((doctor) => doctor.specialties));

  return (
    <div
      className={cn(
        WIDTH,
        'grid grid-cols-[minmax(0,1fr)] gap-16 pt-4 pb-14 md:gap-24 md:pt-8 md:pb-24',
      )}
    >
      <div className="grid gap-6 md:gap-7">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-7 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] md:gap-10">
          <div className="grid gap-4.5 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3">
            <OpenToday clinic={clinic} />
            <h1 className="text-[38px] font-bold leading-[1.08] tracking-[-0.045em] text-foreground max-[360px]:text-[32px] md:text-[46px] lg:text-[56px]">
              {t.rich('title', {
                calm: (words) => <span className="block text-primary">{words}</span>,
              })}
            </h1>
            <p className="max-w-[38ch] text-[16px] leading-[1.58] text-muted-ink md:text-[18px]">
              {t('subtitle')}
            </p>
          </div>
          <div className="relative aspect-5/4 overflow-hidden rounded-3xl bg-muted ring-1 ring-border/70 shadow-card motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3">
            <Image
              src="/images/patient/kham.jpg"
              alt={t('photo')}
              fill
              priority
              sizes="(min-width: 768px) 540px, 100vw"
              className="object-cover object-[44%_22%]"
            />
            <div className="absolute right-3 bottom-3 left-3 flex items-center gap-3 rounded-lg border border-border/80 bg-card/90 px-4 py-2.5 backdrop-blur-md shadow-card sm:right-auto sm:bottom-4.5 sm:left-4.5">
              <Icon icon={StethoscopeIcon} size={20} className="shrink-0 text-primary" />
              <div>
                <b className="block text-sm leading-tight font-semibold text-foreground">
                  {t('pillTitle')}
                </b>
                {specialties.size > 0 && (
                  <span className="block text-[13px] leading-snug text-muted-foreground">
                    {t('pillSubtitle', { count: specialties.size })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-10 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3">
          {doctors?.length ? (
            <BookingBar doctors={doctors} />
          ) : (
            <Surface
              look="outlined"
              padding="none"
              className="flex p-2.5 shadow-card dark:bg-surface"
            >
              <Button asChild size="lg" className="flex-1">
                <Link href="/patient/book">{tBar('book')}</Link>
              </Button>
            </Surface>
          )}
        </div>
      </div>

      <HowVisit />

      {!!services?.length && <BookableTests services={services} />}

      {free.length > 0 && (
        <Section
          title={t('doctors.title')}
          link={{ href: '/doctors', label: t('doctors.all') }}
          isHome
        >
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3 lg:gap-5">
            {free.slice(0, DOCTORS).map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </ul>
        </Section>
      )}

      <AfterVisit />

      <section>
        {clinic && (
          <Surface
            look="outlined"
            padding="none"
            className="grid grid-cols-[minmax(0,1fr)] overflow-hidden md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]"
          >
            <FrontDesk className="h-full min-h-60 rounded-none max-md:aspect-16/10" />
            <div className="grid content-center gap-6 px-6 py-7 md:px-10 md:py-9">
              <div>
                <h2 className="text-[23px] font-bold leading-[1.22] tracking-[-0.03em] text-balance md:text-[26px]">
                  {clinic.name}
                </h2>
                <p className="mt-1.5 text-[15px] text-muted-ink">{t('clinicSubtitle')}</p>
              </div>
              <ClinicFacts clinic={clinic} />
            </div>
          </Surface>
        )}
        <EmergencyNotice />
      </section>

      <section
        id="questions"
        className="scroll-mt-22 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10"
      >
        <div className="lg:sticky lg:top-24">
          <h2 className={H2_HOME}>{t('questions.title')}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-ink">
            {t('questions.subtitle')}
          </p>
        </div>
        <Surface look="outlined" padding="none" className="overflow-hidden">
          {QUESTIONS.map((key) => (
            <details key={key} name="questions" className="group border-border not-first:border-t">
              <summary className="focus-ring flex min-h-15 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-[15.5px] font-semibold -outline-offset-3 transition-colors hover:bg-surface md:px-6 [&::-webkit-details-marker]:hidden">
                {t(`questions.list.${key}.question`)}
                <Icon
                  icon={CaretRightIcon}
                  size={17}
                  className="shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-90 group-open:text-primary"
                />
              </summary>
              <p className="max-w-[66ch] px-5 pb-5 text-[15px] leading-[1.62] text-muted-ink md:px-6">
                {t(`questions.list.${key}.answer`)}
              </p>
            </details>
          ))}
        </Surface>
      </section>
    </div>
  );
}

/** Says nothing when the opening hours are not known. */
function OpenToday({ clinic }: { clinic: PublicClinic | null }) {
  const t = useTranslations('site.home');
  if (!clinic?.openDays?.length || !clinic.openTime || !clinic.closeTime) return null;
  const isOpen = isOpenOn(clinic.openDays);
  return (
    <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-card py-1.5 pr-3.5 pl-2.5 text-[13px] font-semibold text-muted-ink">
      <span
        className={cn(
          'size-2 rounded-full ring-3',
          isOpen ? 'bg-done ring-done-soft' : 'bg-muted-foreground ring-muted',
        )}
        aria-hidden="true"
      />
      {isOpen ? t('openToday', { from: clinic.openTime, to: clinic.closeTime }) : t('closedToday')}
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
    <ul className="grid gap-4">
      {clinic.address && (
        <li className="grid grid-cols-[36px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-0.5">
          <span className="row-span-2 grid size-9 place-items-center rounded-lg bg-surface text-primary">
            <Icon icon={MapPinIcon} size={18} />
          </span>
          <span className="text-[13px] text-muted-foreground">{t('address')}</span>
          <span className="font-semibold text-foreground">{clinic.address}</span>
        </li>
      )}
      <li className="grid grid-cols-[36px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-0.5">
        <span className="row-span-2 grid size-9 place-items-center rounded-lg bg-surface text-primary">
          <Icon icon={ClockIcon} size={18} />
        </span>
        <span className="text-[13px] text-muted-foreground">{t('hours')}</span>
        <span className="font-semibold text-foreground">
          <ClinicHours clinic={clinic} />
        </span>
      </li>
      {clinic.phone && (
        <li className="grid grid-cols-[36px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-0.5">
          <span className="row-span-2 grid size-9 place-items-center rounded-lg bg-surface text-primary">
            <Icon icon={PhoneIcon} size={18} />
          </span>
          <span className="text-[13px] text-muted-foreground">{t('phone')}</span>
          <a
            href={phoneLink(clinic.phone)}
            className="focus-ring w-fit rounded-md font-semibold text-primary hover:underline"
          >
            {clinic.phone}
          </a>
        </li>
      )}
    </ul>
  );
}
