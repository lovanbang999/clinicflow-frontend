'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { SelectField } from '@/components/core/fields';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { meApi } from '../api/me';
import {
  CANCEL_REASONS,
  type AskedService,
  type BookingOptions,
  type CancelReason,
  type FollowUp,
  type MyAppointment,
} from '../api/types';
import { longestFast } from '../utils/bookable';
import { Row } from './Rows';
import { TimePicker } from './TimePicker';

export function AppointmentTag({ appointment }: { appointment: MyAppointment }) {
  const t = useTranslations('portalBooking.tag');
  const { isDoctorAway, isConfirmed, appointment: state, request } = appointment;
  if (state === 'CANCELLED') return <Badge variant="secondary">{t('cancelled')}</Badge>;
  if (state === 'NO_SHOW') return <Badge variant="secondary">{t('missed')}</Badge>;
  if (isDoctorAway) return <Badge variant="warn">{t('away')}</Badge>;
  if (!isConfirmed || request?.status === 'WAITING')
    return <Badge variant="warn">{t('waiting')}</Badge>;
  return <Badge variant="done">{t('held')}</Badge>;
}

/** What to do before coming. */
export function usePreparation() {
  const t = useTranslations('portalBooking.prepare');
  const format = useFormat();
  return ({ request }: Pick<MyAppointment, 'request'>) => {
    if (request?.asksAboutDiabetes) return t('diabetes');
    if (request?.lastMealAt) return t('fast', { time: format.dateTime(request.lastMealAt) });
    return t(request ? 'noFast' : 'usual');
  };
}

const stillWanted = ({ decision }: AskedService) =>
  decision === 'WAITING' || decision === 'APPROVED';

export function MoveDialog({
  appointment,
  onClose,
  onMoved,
}: {
  appointment: MyAppointment;
  onClose: () => void;
  onMoved: () => void;
}) {
  const t = useTranslations('portalBooking.move');
  const options = useApiData<BookingOptions | null>(meApi.bookingOptions, null);
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [doctorId, setDoctorId] = useState(appointment.doctor.id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const wanted = appointment.request?.items.filter(stillWanted).map(({ service }) => service) ?? [];
  const isMorningOnly = longestFast(wanted) > 0 && !appointment.request?.asksAboutDiabetes;

  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('title')}
      description={t('text')}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={(!date || !startTime) && t('pick')}
      onSubmit={() =>
        void run(() => meApi.move(appointment.id, { doctorId, date, startTime }), {
          done: t('done'),
          then: () => {
            onMoved();
            onClose();
          },
        })
      }
    >
      <DataState {...options} onRetry={options.refetch}>
        {({ doctors, fastingUntil }) => (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
            <SelectField
              label={t('doctor')}
              value={doctorId}
              onValueChange={(next) => {
                setDoctorId(next);
                setStartTime('');
                setDate('');
              }}
              options={doctors.map(({ id, fullName }) => ({
                value: id,
                label: doctorName(fullName),
              }))}
            />
            <TimePicker
              doctor={doctors.find(({ id }) => id === doctorId)}
              date={date}
              startTime={startTime}
              before={isMorningOnly ? fastingUntil : undefined}
              onDateChange={(next) => {
                setDate(next);
                setStartTime('');
              }}
              onTimeChange={setStartTime}
            />
          </div>
        )}
      </DataState>
    </FormDialog>
  );
}

export function CancelDialog({
  appointment,
  onClose,
  onCancelled,
}: {
  appointment: MyAppointment;
  onClose: () => void;
  onCancelled: () => void;
}) {
  const t = useTranslations('portalBooking.cancel');
  const [reason, setReason] = useState<CancelReason | ''>('');
  const { run, isBusy } = useAction();
  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('title')}
      description={t('text')}
      submitLabel={t('save')}
      isDestructive
      isBusy={isBusy}
      blocked={!reason && t('pick')}
      onSubmit={() =>
        reason &&
        void run(() => meApi.cancel(appointment.id, reason), {
          done: t('done'),
          then: () => {
            onCancelled();
            onClose();
          },
        })
      }
    >
      <SelectField
        label={t('reason')}
        value={reason}
        onValueChange={setReason}
        placeholder={t('choose')}
        options={CANCEL_REASONS.map((value) => ({ value, label: t(`reasons.${value}`) }))}
      />
    </FormDialog>
  );
}

/** The two buttons of an appointment that can still change, with their dialogs. */
export function ChangeButtons({
  appointment,
  onChanged,
}: {
  appointment: MyAppointment;
  onChanged: () => void;
}) {
  const t = useTranslations('portalBooking');
  const [open, setOpen] = useState<'move' | 'cancel' | null>(null);
  if (!appointment.isOpen) return null;
  const close = () => setOpen(null);
  return (
    <>
      <Button
        variant={appointment.isDoctorAway ? 'default' : 'secondary'}
        onClick={() => setOpen('move')}
      >
        {t('move.open')}
      </Button>
      <Button variant="destructive" onClick={() => setOpen('cancel')}>
        {t('cancel.open')}
      </Button>
      {open === 'move' && (
        <MoveDialog appointment={appointment} onClose={close} onMoved={onChanged} />
      )}
      {open === 'cancel' && (
        <CancelDialog appointment={appointment} onClose={close} onCancelled={onChanged} />
      )}
    </>
  );
}

/** The doctor advised to come back around this day. */
export function FollowUpRow({ followUp }: { followUp: FollowUp }) {
  const t = useTranslations('portalBooking.followUp');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { patientName, doctor, diagnosisName, followUpDate, price, priceUntil, visitId } = followUp;
  const person = `${patientName}, ${doctorName(doctor.fullName)}`;
  return (
    <Row
      date={followUpDate}
      title={diagnosisName ?? t('visit')}
      detail={
        price !== null && priceUntil
          ? `${person}. ${price ? t('price', { price: format.money(price), date: format.date(priceUntil) }) : t('free', { date: format.date(priceUntil) })}`
          : person
      }
      end={
        <Button asChild size="sm" variant="secondary">
          <Link href={`/patient/book?followUp=${visitId}`}>{t('book')}</Link>
        </Button>
      }
    />
  );
}
