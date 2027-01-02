'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { TextField } from '@/components/core/fields';
import { appointmentsApi, type Slot } from '@/features/appointments/api/appointments';
import { useDoctorOptions } from '@/features/doctors/hooks/useDoctorOptions';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { SlotPicker } from './SlotPicker';

export interface MovableAppointment {
  id: string;
  doctorId: string;
  bookingDate: string;
  startTime: string | null;
  patientName: string;
}

interface AppointmentDialogProps {
  appointment: MovableAppointment;
  onClose: () => void;
  onDone: () => void;
}

export function MoveDialog({ appointment, onClose, onDone }: AppointmentDialogProps) {
  const t = useTranslations('appointments.move');
  const format = useFormat();
  const { options } = useDoctorOptions();
  const today = getClinicDateString();
  const day = appointment.bookingDate.slice(0, 10);
  const [slot, setSlot] = useState<Slot>({
    doctorId: appointment.doctorId,
    date: day < today ? today : day,
    startTime: '',
  });
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={
        <>
          <b className="text-foreground">{appointment.patientName}</b>.{' '}
          {t('now', { time: appointment.startTime ?? '', date: format.date(day) })}
        </>
      }
      submitLabel={t('submit')}
      isBusy={isBusy}
      blocked={!slot.startTime && t('pick')}
      onSubmit={() =>
        run(() => appointmentsApi.move(appointment.id, slot), {
          done: t('done'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <SlotPicker value={slot} onValueChange={setSlot} doctors={options} />
    </FormDialog>
  );
}

const LEAST_REASON = 10;

export function CancelDialog({ appointment, onClose, onDone }: AppointmentDialogProps) {
  const t = useTranslations('appointments.cancel');
  const tCare = useTranslations('care');
  const format = useFormat();
  const [reason, setReason] = useState('');
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={`${appointment.patientName}, ${appointment.startTime}, ${format.date(appointment.bookingDate)}`}
      submitLabel={t('submit')}
      isDestructive
      isBusy={isBusy}
      blocked={reason.trim().length < LEAST_REASON && tCare('tooShort', { min: LEAST_REASON })}
      onSubmit={() =>
        run(() => appointmentsApi.cancel(appointment.id, reason.trim()), {
          done: t('done'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <TextField
        label={t('reason')}
        hint={t('reasonHint')}
        value={reason}
        onValueChange={setReason}
        rows={2}
      />
    </FormDialog>
  );
}
