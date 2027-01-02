'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { CheckField, ChoiceField, SelectField, TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { appointmentsApi, type Appointment } from '@/features/appointments/api/appointments';
import { useDoctorOptions } from '@/features/doctors/hooks/useDoctorOptions';
import { patientsDeskApi, type PatientRow } from '@/features/patients/api/patients-desk';
import {
  EMPTY_PERSON,
  missingIn,
  PatientFields,
  toNewPatient,
} from '@/features/patients/components/desk/PatientFields';
import { PatientPicker } from '@/features/patients/components/desk/PatientPicker';
import { boardsApi } from '@/features/visits/api/boards';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useErrorText } from '@/hooks/useErrorText';
import { ApiError } from '@/lib/api/client';

interface CheckInDialogProps {
  /** Leave out for somebody who comes without one. */
  appointment?: Appointment;
  onClose: () => void;
  onDone: () => void;
}

/** Nobody gets into the queue before their own words match the record, except in an emergency. */
export function CheckInDialog({ appointment, onClose, onDone }: CheckInDialogProps) {
  const t = useTranslations('reception');
  const tCare = useTranslations('care');
  const tForm = useTranslations('patientDesk.form');
  const { options } = useDoctorOptions();
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [person, setPerson] = useForm(EMPTY_PERSON);
  const [form, set] = useForm({
    kind: 'known' as 'known' | 'new',
    patient: null as PatientRow | null,
    doctorId: '',
    reason: '',
    identityChecked: false,
    urgent: false,
  });
  const [error, setError] = useState<Error | null>(null);

  const missing = missingIn(person);
  const blocked = () => {
    if (!appointment) {
      if (form.kind === 'known' && !form.patient) return t('dialog.choosePatient');
      if (form.kind === 'new' && missing) return tForm(missing);
      if (!form.doctorId) return t('dialog.chooseDoctor');
      if (!form.reason.trim() && !form.urgent) return t('dialog.reasonNeeded');
    }
    return !form.identityChecked && !form.urgent && tCare('identityFirst');
  };

  const checkIn = async () => {
    if (appointment) {
      await appointmentsApi.checkIn(appointment.id);
      if (form.urgent) {
        const visit = (await boardsApi.day()).find(({ bookingId }) => bookingId === appointment.id);
        if (visit) await visitsApi.setPriority(visit.id, { urgent: true });
      }
      return appointment.patientProfile.fullName;
    }
    const patient =
      form.kind === 'known' && form.patient
        ? form.patient
        : await patientsDeskApi.create(toNewPatient(person));
    // If the next step fails, the profile exists already: do not make it twice
    if (form.kind === 'new')
      set({ kind: 'known', patient: { ...patient, lastVisit: null, oldCodes: [] } });
    await visitsApi.open({
      patientProfileId: patient.id,
      doctorId: form.doctorId,
      patientNotes: form.reason.trim() || undefined,
      urgent: form.urgent || undefined,
    });
    return patient.fullName;
  };

  const isSharedPhone = error instanceof ApiError && error.messageCode === 'PATIENT.SAME_PHONE';

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={appointment ? t('checkIn') : t('checkInNew')}
      submitLabel={t('checkIn')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() => {
        setError(null);
        void run(checkIn, {
          isQuiet: true,
          onError: setError,
          then: () => {
            onClose();
            onDone();
          },
        });
      }}
    >
      {appointment ? (
        <>
          <Person patient={appointment.patientProfile} code={appointment.startTime} withAvatar />
          {appointment.serviceRequest && (
            <Notice title={t('dialog.requested')}>
              {appointment.serviceRequest.status === 'WAITING' && t('dialog.notConfirmed')}
            </Notice>
          )}
        </>
      ) : (
        <>
          <ChoiceField
            label={t('dialog.who')}
            value={form.kind}
            onValueChange={(kind) => set({ kind })}
            options={(['known', 'new'] as const).map((value) => ({
              value,
              label: t(`dialog.${value}`),
            }))}
          />
          {form.kind === 'known' ? (
            <PatientPicker value={form.patient} onValueChange={(patient) => set({ patient })} />
          ) : (
            <>
              <PatientFields form={person} onChange={setPerson} />
              {(isSharedPhone || person.sharesPhone) && (
                <CheckField
                  label={tForm('sharesPhone')}
                  checked={person.sharesPhone}
                  onCheckedChange={(sharesPhone) => setPerson({ sharesPhone })}
                />
              )}
            </>
          )}
          <SelectField
            label={tCare('pickDoctor')}
            placeholder={tCare('chooseDoctor')}
            options={options}
            value={form.doctorId}
            onValueChange={(doctorId) => set({ doctorId })}
          />
          <TextField
            label={t('dialog.reason')}
            hint={t('dialog.reasonHint')}
            value={form.reason}
            onValueChange={(reason) => set({ reason })}
            maxLength={500}
          />
        </>
      )}
      <CheckField
        label={tCare('identity')}
        checked={form.identityChecked}
        onCheckedChange={(identityChecked) => set({ identityChecked })}
      />
      <CheckField
        label={t('dialog.urgent')}
        hint={t('dialog.urgentHint')}
        checked={form.urgent}
        onCheckedChange={(urgent) => set({ urgent })}
      />
      {error && (
        <p role="alert" className="text-destructive">
          {errorText(error)}
        </p>
      )}
    </FormDialog>
  );
}
