'use client';

import { useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Skeleton } from '@/components/ui/skeleton';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { meApi } from '../api/me';
import type { AskedService, Decision, MyAppointment } from '../api/types';
import { ChangeButtons, usePreparation } from '../components/AppointmentParts';
import { PatientPage } from '../components/PatientPage';

const TONE: Record<Decision, 'warn' | 'done' | 'secondary'> = {
  WAITING: 'warn',
  APPROVED: 'done',
  CHANGED: 'done',
  POSTPONED: 'secondary',
  DECLINED: 'secondary',
  CANCELLED: 'secondary',
};

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get('new') === '1';
  const board = useBoard(() => meApi.appointment(id), [id]);
  return (
    <DataState
      {...board}
      onRetry={board.reload}
      loading={<Skeleton className="h-100 rounded-2xl" />}
    >
      {(appointment) => (
        <Appointment appointment={appointment} isNew={isNew} onChanged={board.reload} />
      )}
    </DataState>
  );
}

/** One word for where the appointment stands. */
const stateOf = ({ appointment, isDoctorAway, isConfirmed, request }: MyAppointment) => {
  if (appointment === 'CANCELLED') return 'cancelled';
  if (appointment === 'NO_SHOW') return 'missed';
  if (appointment === 'ARRIVED') return 'arrived';
  if (isDoctorAway) return 'away';
  return !isConfirmed || request?.status === 'WAITING' ? 'waiting' : 'held';
};

function Appointment({
  appointment,
  isNew,
  onChanged,
}: {
  appointment: MyAppointment;
  isNew: boolean;
  onChanged: () => void;
}) {
  const t = useTranslations('portalBooking.detail');
  const tCancel = useTranslations('portalBooking.cancel.reasons');
  const format = useFormat();
  const doctorName = useDoctorName();
  const prepare = usePreparation();
  const { bookingDate, startTime, patientName, doctor, bookingCode, reason, request, visitId } =
    appointment;
  const { cancelReason, clinicReason } = appointment;
  const state = stateOf(appointment);
  const isOver = state === 'cancelled' || state === 'missed';

  return (
    <PatientPage title={t(`title.${state}`)} back={{ href: '/patient/bookings', label: t('back') }}>
      {isNew && !isOver && (
        <Notice title={t(request ? 'askedServices' : 'booked')}>{t('bookedText')}</Notice>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <Surface as="section" padding="none" className="overflow-hidden">
            <div className="p-5">
              <p className="text-[44px] font-bold leading-none tracking-[-0.03em]">{startTime}</p>
              <p className="mt-2 text-[17px] font-semibold">{format.longDate(bookingDate)}</p>
              <p className="text-muted-foreground">
                {[patientName, doctorName(doctor.fullName), doctor.doctorProfile?.room?.name]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            <p className="bg-soft px-5 py-4 text-primary">
              {isOver
                ? clinicReason
                  ? t('clinicReason', { reason: clinicReason })
                  : isCancelReason(cancelReason)
                    ? tCancel(cancelReason)
                    : t('overText')
                : state === 'away'
                  ? t('awayText')
                  : prepare(appointment)}
            </p>
          </Surface>
          {request && (
            <AskedServices appointment={appointment} items={request.items} onChanged={onChanged} />
          )}
        </div>
        <Panel title={t('about')}>
          <Facts
            className="grid-cols-1 gap-y-1 *:not-first:mt-2"
            facts={[
              [
                t('code'),
                <span key="code" className="text-[22px] font-bold tracking-[0.02em]">
                  {bookingCode}
                </span>,
              ],
              [t('reason'), !request && reason],
            ]}
          />
          <div className="mt-5 flex flex-wrap gap-2 *:flex-1">
            <ChangeButtons appointment={appointment} onChanged={onChanged} />
            {isOver && (
              <Button asChild>
                <Link href={`/patient/book?doctorId=${doctor.id}`}>{t('again')}</Link>
              </Button>
            )}
            {visitId && (
              <Button asChild>
                <Link href={`/patient/visits/${visitId}`}>{t('visit')}</Link>
              </Button>
            )}
          </div>
          {appointment.isOpen && <p className="mt-3 text-sm text-muted-foreground">{t('rules')}</p>}
        </Panel>
      </div>
    </PatientPage>
  );
}

const isCancelReason = (
  text: string | null,
): text is 'BUSY' | 'FEELS_BETTER' | 'ELSEWHERE' | 'OTHER' =>
  text === 'BUSY' || text === 'FEELS_BETTER' || text === 'ELSEWHERE' || text === 'OTHER';

/** Each service with the doctor's decision. One that is not decided yet can be taken off. */
function AskedServices({
  appointment,
  items,
  onChanged,
}: {
  appointment: MyAppointment;
  items: AskedService[];
  onChanged: () => void;
}) {
  const t = useTranslations('portalBooking.asked');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [dropping, setDropping] = useState<AskedService | null>(null);
  const isLast =
    items.filter(({ decision }) => decision !== 'CANCELLED' && decision !== 'DECLINED').length ===
    1;

  return (
    <Panel title={t('title')}>
      <p className="-mt-1 mb-2 text-muted-foreground">{t('text')}</p>
      <ul className="divide-y divide-border">
        {items.map((item) => {
          const { id, decision, reason, price, changedToName, service } = item;
          return (
            <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-semibold">{service.name}</p>
                <p className="text-sm text-muted-foreground">
                  {format.money(price)}
                  {changedToName && `. ${t('changedTo', { name: changedToName })}`}
                </p>
                {reason && <p className="mt-1 text-sm">{t('doctorSays', { reason })}</p>}
              </div>
              <Badge variant={TONE[decision]}>{t(`decision.${decision}`)}</Badge>
              {appointment.isOpen && (decision === 'WAITING' || decision === 'APPROVED') && (
                <Button
                  size="sm"
                  variant="destructive"
                  aria-label={t('dropName', { name: service.name })}
                  onClick={() => setDropping(item)}
                >
                  {t('drop')}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {dropping && (
        <FormDialog
          isOpen
          onOpenChange={() => setDropping(null)}
          title={t('dropTitle', { name: dropping.service.name })}
          description={t(isLast ? 'dropLast' : 'dropText')}
          submitLabel={t(isLast ? 'dropAll' : 'drop')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() =>
            void run(() => meApi.dropService(appointment.id, dropping.id), {
              done: t('dropped'),
              then: () => {
                setDropping(null);
                onChanged();
              },
            })
          }
        />
      )}
    </Panel>
  );
}
