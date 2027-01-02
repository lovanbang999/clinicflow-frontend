'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, ChoiceField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { usePatientLine } from '@/components/clinic/Person';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { patientsDeskApi, type DuplicatePair, type MergeCandidate } from '../../api/patients-desk';

/** Fields the two profiles may disagree about. */
const FIELDS = [
  'fullName',
  'dateOfBirth',
  'gender',
  'phone',
  'nationalId',
  'address',
  'email',
  'occupation',
  'workplace',
  'ethnicity',
  'nationality',
  'emergencyContactName',
  'emergencyContactPhone',
] as const;
type MergeField = (typeof FIELDS)[number];

interface MergeDialogProps {
  pair: DuplicatePair;
  onClose: () => void;
  onDone: (keptId: string | null) => void;
}

/** Two profiles of one person, field by field. A person decides, never the program. */
export function MergeDialog({ pair, onClose, onDone }: MergeDialogProps) {
  const t = useTranslations('patientDesk.duplicates');
  const tForm = useTranslations('patientDesk.form');
  const tGender = useTranslations('domain.gender');
  const tCare = useTranslations('care');
  const format = useFormat();
  const line = usePatientLine();
  const { run, isBusy } = useAction();
  const [keptId, setKeptId] = useState(pair.patients[0].id);
  const [taken, setTaken] = useState<MergeField[]>([]);
  const [form, set] = useForm({ reason: '', papersChecked: false });
  const [first, second] = pair.patients;
  const [kept, gone] = keptId === first.id ? [first, second] : [second, first];

  const show = (patient: MergeCandidate, field: MergeField) => {
    const value = patient[field];
    if (!value) return t('empty');
    if (field === 'dateOfBirth') return format.date(value);
    return field === 'gender' && patient.gender ? tGender(patient.gender) : value;
  };
  const differing = FIELDS.filter((field) => gone[field] && gone[field] !== kept[field]);

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('mergeTitle')}
      description={`${t(`why.${pair.why}`)}. ${t('mergeText')}`}
      submitLabel={t('merge')}
      isBusy={isBusy}
      blocked={
        form.reason.trim().length < 5
          ? `${t('reason')} ${tCare('tooShort', { min: 5 })}`
          : !form.papersChecked && t('papersFirst')
      }
      extra={
        <Button
          type="button"
          variant="secondary"
          disabled={isBusy}
          onClick={() =>
            run(() => patientsDeskApi.notDuplicates(kept.id, gone.id), {
              done: t('markedDifferent'),
              then: () => onDone(null),
            })
          }
        >
          {t('different')}
        </Button>
      }
      onSubmit={() =>
        run(
          () =>
            patientsDeskApi.merge({
              keptId: kept.id,
              goneId: gone.id,
              take: taken.filter((field) => differing.includes(field)),
              reason: form.reason.trim(),
              papersChecked: form.papersChecked,
            }),
          { done: t('merged'), then: () => onDone(kept.id) },
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {pair.patients.map((patient) => (
          <div key={patient.id} className="rounded-2xl bg-muted p-4">
            <p className="text-sm text-muted-foreground">{patient.patientCode}</p>
            <p className="font-semibold">{patient.fullName}</p>
            <p className="text-sm">{line(patient)}</p>
            <p className="text-sm">{patient.phone ?? tCare('noPhone')}</p>
            <p className="text-sm">{t('visits', { count: patient._count.visits })}</p>
          </div>
        ))}
      </div>
      <ChoiceField
        label={t('keep')}
        value={keptId}
        onValueChange={(id) => {
          setKeptId(id);
          setTaken([]);
        }}
        options={pair.patients.map(({ id, patientCode }) => ({ value: id, label: patientCode }))}
      />
      {differing.length === 0 && <p className="text-muted-foreground">{t('nothingDiffers')}</p>}
      {differing.map((field) => (
        <ChoiceField
          key={field}
          label={tForm(field)}
          value={taken.includes(field) ? 'gone' : 'kept'}
          onValueChange={(side) =>
            setTaken(side === 'gone' ? [...taken, field] : taken.filter((other) => other !== field))
          }
          options={[
            { value: 'kept', label: show(kept, field) },
            { value: 'gone', label: show(gone, field) },
          ]}
        />
      ))}
      <TextField
        label={t('reason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
      <CheckField
        label={t('papers')}
        checked={form.papersChecked}
        onCheckedChange={(papersChecked) => set({ papersChecked })}
      />
    </FormDialog>
  );
}
