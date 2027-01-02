'use client';

import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { ChoiceField, TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { useDoctorOptions } from '@/features/doctors/hooks/useDoctorOptions';
import { patientsDeskApi, type PatientRow } from '@/features/patients/api/patients-desk';
import {
  EMPTY_PERSON,
  missingIn,
  PatientFields,
  toNewPatient,
} from '@/features/patients/components/desk/PatientFields';
import { PatientPicker } from '@/features/patients/components/desk/PatientPicker';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { appointmentsApi, type Slot } from '../api/appointments';
import { SlotPicker } from './SlotPicker';

interface BookDialogProps {
  /** Who and when, if known already. */
  patient?: PatientRow | null;
  start?: Partial<Slot>;
  onClose: () => void;
  onDone: (slot: Slot) => void;
}

/** For patients who phone, and for those the desk phones. */
export function BookDialog({ patient = null, start, onClose, onDone }: BookDialogProps) {
  const t = useTranslations('appointments.book');
  const tDialog = useTranslations('reception.dialog');
  const tForm = useTranslations('patientDesk.form');
  const format = useFormat();
  const { doctors, options } = useDoctorOptions();
  const { run, isBusy } = useAction();
  const [person, setPerson] = useForm(EMPTY_PERSON);
  const [form, set] = useForm({
    kind: 'known' as 'known' | 'new',
    patient,
    reason: '',
    slot: { doctorId: '', date: getClinicDateString(), startTime: '', ...start } as Slot,
  });
  const fee = doctors.find(({ id }) => id === form.slot.doctorId)?.consultationFee;
  const missing = missingIn(person);

  const blocked = () => {
    if (form.kind === 'known' && !form.patient) return tDialog('choosePatient');
    if (form.kind === 'new' && missing) return tForm(missing);
    if (form.kind === 'new' && !person.phone) return tForm('phoneNeeded');
    if (!form.reason.trim()) return tDialog('reasonNeeded');
    return !form.slot.startTime && t('pick');
  };

  const book = async () => {
    const who =
      form.kind === 'known' && form.patient
        ? form.patient
        : await patientsDeskApi.create(toNewPatient(person));
    if (form.kind === 'new')
      set({ kind: 'known', patient: { ...who, lastVisit: null, oldCodes: [] } });
    return appointmentsApi.book({
      ...form.slot,
      patientProfileId: who.id,
      note: form.reason.trim(),
    });
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      submitLabel={t('submit')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(book, {
          done: t('done', { time: form.slot.startTime, date: format.date(form.slot.date) }),
          then: () => {
            onClose();
            onDone(form.slot);
          },
        })
      }
    >
      <ChoiceField
        label={tDialog('who')}
        value={form.kind}
        onValueChange={(kind) => set({ kind })}
        options={(['known', 'new'] as const).map((value) => ({ value, label: tDialog(value) }))}
      />
      {form.kind === 'known' ? (
        <PatientPicker value={form.patient} onValueChange={(next) => set({ patient: next })} />
      ) : (
        <PatientFields form={person} onChange={setPerson} />
      )}
      <TextField
        label={t('reason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
      <SlotPicker value={form.slot} onValueChange={(slot) => set({ slot })} doctors={options} />
      {fee != null && (
        <p className="text-muted-foreground">{t('fee', { amount: format.money(fee) })}</p>
      )}
      <Notice tone="warn" title={t('emergency')} />
    </FormDialog>
  );
}
