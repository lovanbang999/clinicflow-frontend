'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { CheckField, ChoiceField, SelectField, TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { appointmentsApi, type Appointment } from '@/features/appointments/api/appointments';
import { useDoctorOptions } from '@/features/doctors/hooks/useDoctorOptions';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import type { BoardVisit, VisitDoctor } from '@/types';

interface VisitDialogProps {
  visit: Pick<BoardVisit, 'id' | 'currentDoctorId' | 'currentDoctor' | 'doctors' | 'owes'> & {
    patientProfile: { fullName: string };
    dueAmount?: number;
    refundAmount?: number;
  };
  onClose: () => void;
  onDone: () => void;
}

const closeWhen = (onClose: () => void) => (isOpen: boolean) => !isOpen && onClose();

export function LeaveDialog({ visit, onClose, onDone }: VisitDialogProps) {
  const t = useTranslations('reception.leave');
  const tCare = useTranslations('care');
  const format = useFormat();
  const [reason, setReason] = useState('');
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={closeWhen(onClose)}
      title={t('title')}
      description={t('text', { name: visit.patientProfile.fullName })}
      submitLabel={t('confirm')}
      isDestructive
      isBusy={isBusy}
      blocked={reason.trim().length < 3 && tCare('tooShort', { min: 3 })}
      onSubmit={() =>
        run(() => visitsApi.leave(visit.id, reason.trim()), {
          done: t('done'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      {!!visit.dueAmount && (
        <Notice tone="warn" title={t('owes', { amount: format.money(visit.dueAmount) })} />
      )}
      <Notice
        title={
          visit.refundAmount
            ? t('refund', { amount: format.money(visit.refundAmount) })
            : t('refundLater')
        }
      />
      <TextField label={t('reason')} value={reason} onValueChange={setReason} maxLength={500} />
    </FormDialog>
  );
}

export function ChangeDoctorDialog({ visit, onClose, onDone }: VisitDialogProps) {
  const t = useTranslations('reception.change');
  const tCare = useTranslations('care');
  const doctorName = useDoctorName();
  const { options } = useDoctorOptions();
  const [doctorId, setDoctorId] = useState('');
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={closeWhen(onClose)}
      title={t('title')}
      description={t('text', {
        name: visit.patientProfile.fullName,
        doctor: doctorName(visit.currentDoctor.fullName),
      })}
      submitLabel={t('title')}
      isBusy={isBusy}
      blocked={!doctorId && t('same')}
      onSubmit={() =>
        run(() => visitsApi.changeDoctor(visit.id, doctorId), {
          done: t('done'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <SelectField
        label={tCare('pickDoctor')}
        placeholder={tCare('chooseDoctor')}
        options={options.filter(({ value }) => value !== visit.currentDoctorId)}
        value={doctorId}
        onValueChange={setDoctorId}
      />
      <Notice title={t('fee')} />
    </FormDialog>
  );
}

/** Another specialty in the same visit: for an opinion, or to take over. */
export function ReferDialog({ visit, onClose, onDone }: VisitDialogProps) {
  const t = useTranslations('reception.refer');
  const tCare = useTranslations('care');
  const { options } = useDoctorOptions();
  const [form, set] = useForm({
    doctorId: '',
    question: '',
    back: 'returns' as 'returns' | 'takesOver',
    agreed: false,
  });
  const { run, isBusy } = useAction();
  const involved = visit.doctors
    .filter(({ status }) => status !== 'CANCELLED')
    .map(({ doctorId }) => doctorId);

  const blocked = () => {
    if (!form.doctorId) return tCare('chooseDoctor');
    if (form.question.trim().length < 5) return tCare('tooShort', { min: 5 });
    return !form.agreed && t('agreeFirst');
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={closeWhen(onClose)}
      title={t('title')}
      description={visit.patientProfile.fullName}
      submitLabel={t('confirm')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          () =>
            visitsApi.refer(visit.id, {
              doctorId: form.doctorId,
              back: form.back === 'returns',
              question: form.question.trim(),
            }),
          {
            done: t('done'),
            then: () => {
              onClose();
              onDone();
            },
          },
        )
      }
    >
      <SelectField
        label={tCare('pickDoctor')}
        placeholder={tCare('chooseDoctor')}
        options={options.filter(({ value }) => !involved.includes(value))}
        value={form.doctorId}
        onValueChange={(doctorId) => set({ doctorId })}
      />
      <TextField
        label={t('question')}
        value={form.question}
        onValueChange={(question) => set({ question })}
        rows={2}
        maxLength={500}
      />
      <ChoiceField
        label={t('back')}
        value={form.back}
        onValueChange={(back) => set({ back })}
        options={(['returns', 'takesOver'] as const).map((value) => ({ value, label: t(value) }))}
      />
      <Notice title={t('fee')} />
      <CheckField
        label={t('agreed')}
        checked={form.agreed}
        onCheckedChange={(agreed) => set({ agreed })}
      />
    </FormDialog>
  );
}

export function DropReferralDialog({
  visit,
  invited,
  onClose,
  onDone,
}: VisitDialogProps & { invited: VisitDoctor }) {
  const t = useTranslations('reception.refer');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const title = t('dropTitle', { doctor: doctorName(invited.doctor.fullName) });

  return (
    <FormDialog
      isOpen
      onOpenChange={closeWhen(onClose)}
      title={title}
      description={t('dropText')}
      submitLabel={title.replace('?', '')}
      isDestructive
      isBusy={isBusy}
      onSubmit={() =>
        run(() => visitsApi.cancelReferral(visit.id, invited.doctorId), {
          done: t('dropped'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    />
  );
}

export function NoShowDialog({
  appointment,
  onClose,
  onDone,
}: {
  appointment: Appointment;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('reception.noShow');
  const tMenu = useTranslations('reception.menu');
  const tCare = useTranslations('care');
  const [hasCalled, setHasCalled] = useState(false);
  const { run, isBusy } = useAction();
  const { patientProfile, startTime } = appointment;

  return (
    <FormDialog
      isOpen
      onOpenChange={closeWhen(onClose)}
      title={t('title')}
      description={t('text', {
        name: patientProfile.fullName,
        time: startTime,
        phone: patientProfile.phone ?? tCare('noPhone'),
      })}
      submitLabel={tMenu('noShow')}
      isDestructive
      isBusy={isBusy}
      blocked={!hasCalled && t('callFirst')}
      onSubmit={() =>
        run(() => appointmentsApi.noShow(appointment.id), {
          done: t('done'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <CheckField label={t('called')} checked={hasCalled} onCheckedChange={setHasCalled} />
    </FormDialog>
  );
}
