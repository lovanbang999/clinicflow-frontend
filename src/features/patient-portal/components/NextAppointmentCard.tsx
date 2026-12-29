'use client';

import { parse } from 'date-fns';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import {
  CalendarBlankIcon,
  MapPinIcon,
  CalendarXIcon,
  ClockIcon,
} from '@phosphor-icons/react';
import { NextBooking } from '@/types/dashboard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { StatusBadge } from '@/components/clinic/StatusBadge';

interface NextAppointmentProps {
  nextBooking: NextBooking | null | undefined;
}

export function NextAppointmentCard({ nextBooking }: NextAppointmentProps) {
  const tTerm = useTranslations('ui.terms');
  const formats = useFormat();
  const t = useTranslations('patientOverview');
  const doctorName = useDoctorName();

  const dateTime = nextBooking?.startTime ? parse(
    nextBooking.startTime,
    'HH:mm',
    new Date()
  ) : null;

  if (!nextBooking) {
    return (
      <section className="bg-card rounded-2xl p-8 border border-border text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <CalendarXIcon weight="fill" className="text-muted-foreground text-3xl" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{t('noUpcomingAppointments')}</h3>
        <p className="text-muted-foreground mb-6">{t('noUpcomingDescription')}</p>
        <Link href="/patient/book" className="inline-flex bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold transition-all shadow-lg">
          {t('bookCheckup')}
        </Link>
      </section>
    );
  }

  return (
    <section className="bg-card rounded-2xl p-5 md:p-8 shadow-sm border border-border relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-5  pointer-events-none  transition-transform hidden md:block">
        <CalendarBlankIcon weight="fill" className="text-[128px]" />
      </div>
      <div className="flex flex-col md:flex-row gap-5 md:gap-8 items-start md:items-center relative z-10">
        <div className="flex-shrink-0 flex items-center gap-4 w-full md:w-auto">
          {nextBooking.doctor.avatar ? (
            <Image src={nextBooking.doctor.avatar} alt={tTerm('doctorPhoto')} width={160} height={160} className="w-20 h-20 md:w-40 md:h-40 rounded-2xl object-cover shadow-lg ring-2 md:ring-4 ring-border" />
          ) : (
            <div className="w-20 h-20 md:w-40 md:h-40 rounded-2xl bg-soft text-primary flex items-center justify-center text-3xl md:text-4xl shadow-lg ring-2 md:ring-4 ring-border font-bold">
              {(nextBooking.doctor?.fullName || 'DR').substring(0, 2).toUpperCase()}
            </div>
          )}
          <div className="md:hidden flex-1">
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge kind="booking" status={nextBooking.status as never} />
            </div>
            <h2 className="text-xl font-bold text-foreground leading-tight mb-0.5">
              {nextBooking.service?.name || t('labels.generalConsultation')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {doctorName(nextBooking.doctor?.fullName) || t('unknownDoctor')}
            </p>
          </div>
        </div>

        <div className="flex-grow w-full md:w-auto">
          <div className="hidden md:flex flex-wrap items-center gap-3 mb-3">
            <StatusBadge kind="booking" status={nextBooking.status as never} />
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-ink font-medium">{t('nextAppointment')}</span>
          </div>

          <h2 className="hidden md:block text-2xl md:text-3xl font-bold text-foreground mb-2">
            {nextBooking.service?.name || t('labels.generalConsultation')}
          </h2>
          <p className="hidden md:block text-muted-foreground mb-6 text-lg">
            {t('withDoctor')} <span className="text-foreground font-semibold">{doctorName(nextBooking.doctor?.fullName) || t('unknownDoctor')}</span>
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-8 w-full">
            <div className="flex items-center gap-3 bg-surface px-3 py-2 md:px-4 md:py-2 rounded-xl flex-1">
              <CalendarBlankIcon weight="fill" className="text-primary text-xl" />
              <div>
                <p className="text-xs md:text-xs text-muted-foreground font-medium">{t('labels.date')}</p>
                <p className="text-xs md:text-sm font-semibold">{formats.date(nextBooking.bookingDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface px-3 py-2 md:px-4 md:py-2 rounded-xl flex-1">
              <ClockIcon weight="fill" className="text-primary text-xl" />
              <div>
                <p className="text-xs md:text-xs text-muted-foreground font-medium">{t('labels.time')}</p>
                <p className="text-xs md:text-sm font-semibold">{dateTime ? formats.time(dateTime) : t('labels.waitingQueue')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface px-3 py-2 md:px-4 md:py-2 rounded-xl flex-1">
              <MapPinIcon weight="fill" className="text-primary text-xl" />
              <div>
                <p className="text-xs md:text-xs text-muted-foreground font-medium">{t('labels.location')}</p>
                <p className="text-xs md:text-sm font-semibold">{t('labels.generalRoom')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2 w-full md:w-auto mt-2 md:mt-0">
          <Link href={`/patient/bookings/${nextBooking.id}`} className="bg-soft hover:bg-soft text-primary px-6 py-2.5 md:py-3 rounded-xl font-bold transition-colors text-center w-full flex-1">
            {t('labels.viewDetails')}
          </Link>
          <button className="bg-muted hover:bg-fill-strong px-6 py-2.5 md:py-3 rounded-xl font-bold transition-colors text-center w-full flex-1 cursor-pointer">
            {t('labels.reschedule')}
          </button>
        </div>
      </div>
    </section>
  );
}
