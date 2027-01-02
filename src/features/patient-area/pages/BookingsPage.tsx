'use client';

import { useTranslations } from 'next-intl';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { meApi } from '../api/me';
import type { MyAppointment } from '../api/types';
import {
  AppointmentTag,
  ChangeButtons,
  FollowUpRow,
  usePreparation,
} from '../components/AppointmentParts';
import { WhoFilter } from '../components/Family';
import { PatientPage, Section } from '../components/PatientPage';
import { DateTile, Row, Rows } from '../components/Rows';
import { useWho } from '../hooks/useWho';

export default function BookingsPage() {
  const t = useTranslations('portalBooking.list');
  const board = useBoard(async () => {
    const [people, appointments] = await Promise.all([meApi.people(), meApi.appointments()]);
    return { people, ...appointments };
  });
  const people = board.data?.people ?? [];
  const { ofWho } = useWho(people);

  return (
    <PatientPage
      title={t('title')}
      actions={
        <Button asChild>
          <Link href="/patient/book">{t('book')}</Link>
        </Button>
      }
    >
      <WhoFilter people={people} />
      <DataState {...board} onRetry={board.reload}>
        {(data) => {
          const upcoming = ofWho(data.upcoming);
          const ended = ofWho(data.ended);
          const followUps = ofWho(data.followUps);
          return (
            <>
              <Section title={t('upcoming')}>
                {upcoming.length ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
                    {upcoming.map((appointment) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        onChanged={board.reload}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={CalendarBlankIcon}
                    title={t('none')}
                    hint={t('noneHint')}
                    isCard
                  />
                )}
              </Section>
              {followUps.length > 0 && (
                <Section title={t('followUps')}>
                  <Rows>
                    {followUps.map((followUp) => (
                      <FollowUpRow key={followUp.visitId} followUp={followUp} />
                    ))}
                  </Rows>
                </Section>
              )}
              {ended.length > 0 && (
                <Section title={t('ended')}>
                  <Rows>
                    {ended.map((appointment) => (
                      <EndedRow key={appointment.id} appointment={appointment} />
                    ))}
                  </Rows>
                </Section>
              )}
            </>
          );
        }}
      </DataState>
    </PatientPage>
  );
}

function AppointmentCard({
  appointment,
  onChanged,
}: {
  appointment: MyAppointment;
  onChanged: () => void;
}) {
  const t = useTranslations('portalBooking.list');
  const format = useFormat();
  const doctorName = useDoctorName();
  const prepare = usePreparation();
  const {
    id,
    bookingDate,
    startTime,
    patientName,
    doctor,
    reason,
    bookingCode,
    request,
    isDoctorAway,
  } = appointment;
  return (
    <Surface as="article" className="grid content-between gap-4">
      <div className="grid gap-3">
        <div className="flex items-start gap-3.5">
          <DateTile date={bookingDate} />
          <div className="min-w-0 flex-1">
            <h3 className="text-[17px] font-semibold">
              {startTime ? `${startTime}, ` : ''}
              {format.longDate(bookingDate)}
            </h3>
            <p className="text-muted-foreground">
              {patientName}, {doctorName(doctor.fullName)}
            </p>
          </div>
          <AppointmentTag appointment={appointment} />
        </div>
        {request ? (
          <p>{request.items.map(({ service }) => service.name).join(', ')}</p>
        ) : (
          reason && <p className="wrap-break-word">{reason}</p>
        )}
        <p className="rounded-xl bg-muted px-3.5 py-2.5 text-sm text-muted-ink">
          {isDoctorAway ? t('awayText') : prepare(appointment)}
        </p>
        <p className="text-sm text-muted-foreground">{t('code', { code: bookingCode })}</p>
      </div>
      <div className="flex flex-wrap gap-2 max-sm:*:flex-1">
        <ChangeButtons appointment={appointment} onChanged={onChanged} />
        <Button asChild variant="ghost">
          <Link href={`/patient/bookings/${id}`}>{t('detail')}</Link>
        </Button>
      </div>
    </Surface>
  );
}

function EndedRow({ appointment }: { appointment: MyAppointment }) {
  const doctorName = useDoctorName();
  const { id, bookingDate, startTime, patientName, doctor } = appointment;
  return (
    <Row
      href={`/patient/bookings/${id}`}
      date={bookingDate}
      title={[startTime, patientName].filter(Boolean).join(', ')}
      detail={doctorName(doctor.fullName)}
      end={<AppointmentTag appointment={appointment} />}
    />
  );
}
