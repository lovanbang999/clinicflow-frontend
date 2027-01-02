'use client';

import { useTranslations } from 'next-intl';
import { CheckField, DateTimeField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { getClinicDateString, toClinicInstant, toClinicInput } from '@/lib/utils/clinic-date';
import {
  INCIDENT_KINDS,
  INCIDENT_LEVELS,
  safetyApi,
  type Incident,
  type IncidentInput,
  type IncidentKind,
  type IncidentLevel,
} from '../api/safety';

export const SEVERE_LEVELS: readonly IncidentLevel[] = ['G', 'H', 'I'];

interface IncidentDialogProps {
  /** What is known already, for example after a reaction. */
  start?: Partial<
    Pick<
      IncidentInput,
      'kind' | 'visitId' | 'orderId' | 'patientProfileId' | 'place' | 'medicine' | 'what'
    >
  >;
  patientName?: string;
  onClose: () => void;
  onDone: (incident: Incident) => void;
}

export function IncidentDialog({ start = {}, patientName, onClose, onDone }: IncidentDialogProps) {
  const t = useTranslations('safety');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm(() => ({
    kind: (start.kind ?? '') as IncidentKind | '',
    level: '' as IncidentLevel | '',
    place: start.place ?? '',
    when: toClinicInput(new Date()),
    medicine: start.medicine ?? '',
    what: start.what ?? '',
    action: '',
    suggestion: '',
    witness: '',
    toldDoctor: false,
    toldPatient: false,
    toldFamily: false,
  }));
  const needsMedicine = form.kind === 'DRUG_REACTION';

  const blocked = () => {
    if (!form.kind || !form.level) return t('form.chooseBoth');
    if (form.place.trim().length < 2 || !form.when) return tCare('required');
    if (needsMedicine && form.medicine.trim().length < 3)
      return `${t('form.medicine')}: ${tCare('required')}`;
    if (form.what.trim().length < 10) return `${t('form.what')}: ${tCare('tooShort', { min: 10 })}`;
    return form.action.trim().length < 3 && `${t('form.action')}: ${tCare('tooShort', { min: 3 })}`;
  };

  const send = () =>
    safetyApi.report({
      kind: form.kind as IncidentKind,
      level: form.level as IncidentLevel,
      visitId: start.visitId,
      orderId: start.orderId,
      patientProfileId: start.patientProfileId,
      place: form.place.trim(),
      happenedAt: toClinicInstant(form.when),
      medicine: needsMedicine ? form.medicine.trim() : undefined,
      what: form.what.trim(),
      action: form.action.trim(),
      suggestion: form.suggestion.trim() || undefined,
      witness: form.witness.trim() || undefined,
      toldDoctor: form.toldDoctor,
      toldPatient: form.toldPatient,
      toldFamily: form.toldFamily,
    });

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('form.title')}
      description={[patientName, t('form.intro')].filter(Boolean).join('. ')}
      submitLabel={t('form.send')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() => run(send, { then: onDone })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('form.kind')}
          value={form.kind}
          onValueChange={(kind) => set({ kind })}
          options={INCIDENT_KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))}
        />
        <SelectField
          label={t('form.level')}
          value={form.level}
          onValueChange={(level) => set({ level })}
          options={INCIDENT_LEVELS.map((value) => ({ value, label: t(`levels.${value}`) }))}
        />
        <TextField
          label={t('form.place')}
          value={form.place}
          onValueChange={(place) => set({ place })}
          maxLength={200}
        />
        <DateTimeField
          label={t('form.when')}
          max={getClinicDateString()}
          value={form.when}
          onValueChange={(when) => set({ when })}
        />
      </div>
      {form.level && SEVERE_LEVELS.includes(form.level) && (
        <Notice tone="danger" isAlert title={t('form.severe')} />
      )}
      {needsMedicine && (
        <TextField
          label={t('form.medicine')}
          value={form.medicine}
          onValueChange={(medicine) => set({ medicine })}
          maxLength={200}
        />
      )}
      <TextField
        label={t('form.what')}
        rows={3}
        value={form.what}
        onValueChange={(what) => set({ what })}
      />
      <TextField
        label={t('form.action')}
        rows={2}
        value={form.action}
        onValueChange={(action) => set({ action })}
      />
      <TextField
        label={t('form.idea')}
        value={form.suggestion}
        onValueChange={(suggestion) => set({ suggestion })}
        maxLength={500}
      />
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{t('form.told')}</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {(['toldDoctor', 'toldPatient', 'toldFamily'] as const).map((key) => (
            <CheckField
              key={key}
              label={t(`form.${key}`)}
              checked={form[key]}
              onCheckedChange={(checked) => set({ [key]: checked })}
            />
          ))}
        </div>
      </fieldset>
      <TextField
        label={t('form.witness')}
        value={form.witness}
        onValueChange={(witness) => set({ witness })}
        maxLength={200}
      />
    </FormDialog>
  );
}
