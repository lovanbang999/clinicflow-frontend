'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  CalendarCheckIcon,
  CalendarXIcon,
  DeviceMobileIcon,
  FileTextIcon,
  PillIcon,
  type Icon as Glyph,
} from '@phosphor-icons/react';
import { TextLink } from '@/components/core/TextLink';
import { Surface } from '@/components/core/Surface';
import { Panel } from '@/components/core/Panel';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Skeleton } from '@/components/ui/skeleton';
import { PhoneDialog } from '@/features/auth/components/PhoneDialog';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { meApi } from '../api/me';
import type { HomeData } from '../api/types';
import { AppointmentTag } from '../components/AppointmentParts';
import { MedicinesToday } from '../components/MedicinesToday';
import { Section } from '../components/PatientPage';
import { Row, Rows } from '../components/Rows';
import { VisitTicket } from '../components/VisitTicket';
import { Vitals } from '../components/Vitals';
import { useFamilyLine } from '../hooks/useFamilyLine';
import { shortName } from '../utils/person';

export default function HomePage() {
  const home = useBoard(meApi.home);
  return (
    <DataState {...home} onRetry={home.reload} loading={<Skeleton className="h-80 rounded-3xl" />}>
      {(data) => <Home home={data} />}
    </DataState>
  );
}

function Home({ home }: { home: HomeData }) {
  const t = useTranslations('portal.home');
  const { here, upcoming, recent, medicines, people, vitals } = home;
  const format = useFormat();
  const doctorName = useDoctorName();
  const line = useFamilyLine();
  const relatives = people.filter(({ isSelf }) => !isSelf);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-9 pb-6">
      <Hero home={home} />

      {here.length > 0 && (
        <Section title={t('here')}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
            {here.map((visit) => (
              <Link
                key={visit.id}
                href={`/patient/visits/${visit.id}`}
                className="focus-ring rounded-2xl"
              >
                <VisitTicket visit={visit} />
              </Link>
            ))}
          </div>
        </Section>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-9">
          <Attention home={home} />
          <Section
            title={t('upcoming')}
            link={{ href: '/patient/bookings', label: t('allBookings') }}
          >
            {upcoming.length ? (
              <Rows>
                {upcoming.map((appointment) => (
                  <Row
                    key={appointment.id}
                    href={`/patient/bookings/${appointment.id}`}
                    date={appointment.bookingDate}
                    title={[appointment.startTime, format.longDate(appointment.bookingDate)]
                      .filter(Boolean)
                      .join(', ')}
                    detail={`${appointment.patientName}, ${doctorName(appointment.doctor.fullName)}`}
                    end={<AppointmentTag appointment={appointment} />}
                  />
                ))}
              </Rows>
            ) : (
              <Surface as="p" className="text-muted-foreground">
                {t('noUpcoming')}
              </Surface>
            )}
          </Section>
          {(recent.length > 0 || !here.length) && (
            <Section
              title={t('recent')}
              link={{ href: '/patient/records', label: t('allRecords') }}
            >
              {recent.length ? (
                <Rows>
                  {recent.map((visit) => (
                    <Row
                      key={visit.id}
                      href={`/patient/visits/${visit.id}`}
                      date={visit.visitDate}
                      title={visit.diagnosisName ?? visit.code}
                      detail={`${visit.patientName}, ${doctorName(visit.doctor.fullName)}`}
                    />
                  ))}
                </Rows>
              ) : (
                <Surface as="p" className="text-muted-foreground">
                  {t('noRecent')}
                </Surface>
              )}
            </Section>
          )}
        </div>

        <aside className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <Panel
            title={t('medicines')}
            actions={<PanelLink href="/patient/meds" label={t('detail')} />}
          >
            <MedicinesToday courses={medicines} />
          </Panel>
          <Panel
            title={t('family')}
            actions={<PanelLink href="/patient/account" label={t('manage')} />}
          >
            {relatives.length ? (
              <ul className="grid gap-3.5">
                {relatives.map((person) => (
                  <li key={person.id} className="flex items-center gap-3">
                    <Avatar name={person.fullName} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{person.fullName}</p>
                      <p className="text-sm text-muted-foreground">{line(person)}</p>
                    </div>
                    {!person.canOpen && <Badge variant="warn">{t('closed')}</Badge>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t('noFamily')}</p>
            )}
          </Panel>
          {vitals?.vitals && (
            <Panel title={t('vitals')}>
              <p className="-mt-2 mb-3 text-sm text-muted-foreground">
                {t('measured', { date: format.date(vitals.visitDate) })}
              </p>
              <Vitals vitals={vitals.vitals} />
            </Panel>
          )}
        </aside>
      </div>
      <ClinicInfo />
    </div>
  );
}

const PanelLink = ({ href, label }: { href: string; label: string }) => (
  <TextLink href={href} className="py-1">
    {label}
  </TextLink>
);

function Hero({ home: { people, upcoming } }: { home: HomeData }) {
  const t = useTranslations('portal.home');
  const format = useFormat();
  const doctorName = useDoctorName();
  const [nearest] = upcoming;
  const me = people.find(({ isSelf }) => isSelf);
  return (
    <section className="grid overflow-hidden rounded-3xl bg-deep text-on-deep md:grid-cols-[minmax(0,1fr)_42%]">
      <div className="flex flex-col justify-center gap-3 p-6 md:p-10">
        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em] md:text-[38px]">
          {t('hello', { name: shortName(me?.fullName ?? '') })}
        </h1>
        <p className="max-w-[44ch] text-[17px]">
          {nearest
            ? t('nearest', {
                time: nearest.startTime ?? '',
                date: format.longDate(nearest.bookingDate),
                doctor: doctorName(nearest.doctor.fullName),
              })
            : t('nothing')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button variant="on-deep" asChild size="lg">
            <Link href="/patient/book">{t('book')}</Link>
          </Button>
          <Button variant="on-deep-quiet" asChild size="lg">
            <Link href="/patient/services">{t('services')}</Link>
          </Button>
        </div>
      </div>
      <div className="relative min-h-64 max-md:hidden">
        <Image
          src="/images/patient/kham.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 460px, 1px"
          className="object-cover"
        />
      </div>
    </section>
  );
}

const DAY_MS = 86_400_000;
/** A follow-up is worth a reminder from this many days before. */
const SOON_DAYS = 7;

interface Todo {
  key: string;
  icon: Glyph;
  title: string;
  detail: string;
  action: string;
  href: string;
}

/** What the patient has to do, or should know about. Nothing: no section. */
function Attention({ home }: { home: HomeData }) {
  const t = useTranslations('portal.home.attention');
  const format = useFormat();
  const doctorName = useDoctorName();
  const needsPhone = useAuthStore((state) => state.user?.phoneConfirmed === false);
  const [isConfirming, setIsConfirming] = useState(false);
  const today = getClinicDateString();
  const daysTo = (date: string) => (Date.parse(date.slice(0, 10)) - Date.parse(today)) / DAY_MS;

  const todos: Todo[] = [
    ...home.doctorAway.map(({ id, patientName, startTime, bookingDate }) => ({
      key: id,
      icon: CalendarXIcon,
      title: t('away'),
      detail: [patientName, startTime, format.longDate(bookingDate)].filter(Boolean).join(', '),
      action: t('move'),
      href: `/patient/bookings/${id}`,
    })),
    ...home.replaced.map(({ visitId, patientName }) => ({
      key: `rx-${visitId}`,
      icon: PillIcon,
      title: t('replaced'),
      detail: t('replacedText', { name: patientName }),
      action: t('seePrescription'),
      href: `/patient/visits/${visitId}`,
    })),
    ...home.news.map(({ id, visitDate, patientName, diagnosisName }) => ({
      key: `news-${id}`,
      icon: FileTextIcon,
      title: t('news', { date: format.dayMonth(visitDate) }),
      detail: [patientName, diagnosisName].filter(Boolean).join(', '),
      action: t('see'),
      href: `/patient/visits/${id}`,
    })),
    ...home.followUps
      .filter(({ followUpDate }) => daysTo(followUpDate) <= SOON_DAYS)
      .map(({ visitId, followUpDate, patientName, doctor }) => ({
        key: `again-${visitId}`,
        icon: CalendarCheckIcon,
        title: t(daysTo(followUpDate) < 0 ? 'followUpLate' : 'followUp', {
          date: format.dayMonth(followUpDate),
        }),
        detail: `${patientName}, ${doctorName(doctor.fullName)}`,
        action: t('book'),
        href: `/patient/book?followUp=${visitId}`,
      })),
  ];
  if (!todos.length && !needsPhone) return null;

  return (
    <Section title={t('title')}>
      <Rows>
        {needsPhone && (
          <Row
            icon={DeviceMobileIcon}
            title={t('phone')}
            detail={t('phoneText')}
            end={
              <Button size="sm" variant="secondary" onClick={() => setIsConfirming(true)}>
                {t('confirmPhone')}
              </Button>
            }
          />
        )}
        {todos.map(({ key, icon, title, detail, action, href }) => (
          <Row
            key={key}
            icon={icon}
            title={title}
            detail={detail}
            end={
              <Button asChild size="sm" variant="secondary">
                <Link href={href}>{action}</Link>
              </Button>
            }
          />
        ))}
      </Rows>
      {isConfirming && <PhoneDialog onClose={() => setIsConfirming(false)} />}
    </Section>
  );
}

function ClinicInfo() {
  const t = useTranslations('portal.home.clinic');
  const { name, address, phone } = useClinicProfile();
  return (
    <Section title={name || t('title')}>
      <Surface as="dl" className="grid gap-x-10 gap-y-4 sm:grid-cols-3">
        {address && (
          <div>
            <dt className="text-sm text-muted-foreground">{t('address')}</dt>
            <dd>{address}</dd>
          </div>
        )}
        {phone && (
          <div>
            <dt className="text-sm text-muted-foreground">{t('phone')}</dt>
            <dd>
              <TextLink href={`tel:${phone.replace(/\s/g, '')}`} className="font-semibold">
                {phone}
              </TextLink>
            </dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-muted-foreground">{t('emergency')}</dt>
          <dd>{t('emergencyText')}</dd>
        </div>
      </Surface>
    </Section>
  );
}
