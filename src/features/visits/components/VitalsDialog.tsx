'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { usePatientLine } from '@/components/clinic/Person';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useForm } from '@/hooks/useForm';
import { ApiError } from '@/lib/api/client';
import type { VisitPatient, Vitals } from '@/types';
import {
  AllergyFields,
  allergyFormOf,
  isAnswered,
  saveAllergies,
  type AllergyForm,
} from './AllergyDialog';

/** What the backend accepts. Further out is a typing error, not a patient. */
const LIMITS = {
  systolic: [50, 260, 'mmHg'],
  diastolic: [20, 160, 'mmHg'],
  heartRate: [20, 300, null],
  temperature: [30, 45, '°C'],
  spO2: [30, 100, '%'],
  respiratoryRate: [4, 100, null],
  weightKg: [0.3, 500, 'kg'],
  heightCm: [20, 260, 'cm'],
} as const;
type VitalName = keyof typeof LIMITS;
const NAMES = Object.keys(LIMITS) as VitalName[];

const numberOf = (text: string) => (text.trim() ? Number(text.replace(',', '.')) : undefined);

interface VitalsDialogProps {
  visit: { id: string; code: string; patientProfile: VisitPatient; vitals: Vitals | null };
  onClose: () => void;
  onSaved: () => void;
}

/** Who it is, what was measured, and the question about allergies: one form, in that order. */
export function VitalsDialog({ visit, onClose, onSaved }: VitalsDialogProps) {
  const t = useTranslations('vitalsDesk');
  const tVital = useTranslations('care.vitals');
  const tCare = useTranslations('care');
  const { errorText } = useErrorText();
  const line = usePatientLine();
  const { run, isBusy } = useAction();
  const patient = visit.patientProfile;
  const [isIdentified, setIsIdentified] = useState(false);
  const [unusual, setUnusual] = useState<VitalName[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [allergies, setAllergies] = useForm<AllergyForm>(() => allergyFormOf(patient));
  const [form, set] = useForm(
    () =>
      Object.fromEntries(
        NAMES.map((name) => [name, visit.vitals?.[name] ? String(Number(visit.vitals[name])) : '']),
      ) as Record<VitalName, string>,
  );

  const rangeError = (name: VitalName) => {
    const value = numberOf(form[name]);
    const [min, max] = LIMITS[name];
    return (
      value !== undefined &&
      !(value >= min && value <= max) &&
      t('range', { name: tVital(name), min, max })
    );
  };

  const blocked = () => {
    if (!isIdentified) return tCare('identityFirst');
    if (!form.heartRate.trim() && !form.temperature.trim()) return t('atLeastOne');
    if (!form.systolic.trim() !== !form.diastolic.trim()) return t('bothPressures');
    if (form.systolic && Number(form.systolic) <= Number(form.diastolic)) return t('pressureOrder');
    return (
      NAMES.map(rangeError).find(Boolean) ||
      (!isAnswered(allergies) && tCare('allergy.chooseFirst'))
    );
  };

  const save = async () => {
    await saveAllergies(patient.id, allergies);
    await visitsApi.saveVitals(visit.id, {
      ...Object.fromEntries(NAMES.map((name) => [name, numberOf(form[name])])),
      confirmed: unusual.length > 0,
    });
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={patient.fullName}
      description={[visit.code, line(patient)].join(', ')}
      submitLabel={t(unusual.length ? 'saveAnyway' : 'save')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(save, {
          isQuiet: true,
          done: t('saved', { name: patient.fullName }),
          then: onSaved,
          onError: (reason) => {
            if (reason instanceof ApiError && reason.messageCode === 'VITALS.CONFIRM') {
              setError(null);
              setUnusual(String(reason.params?.fields ?? '').split(',') as VitalName[]);
            } else setError(errorText(reason));
          },
        })
      }
    >
      <CheckField
        label={tCare('identity')}
        checked={isIdentified}
        onCheckedChange={setIsIdentified}
      />
      <div className="grid grid-cols-2 gap-3">
        {NAMES.map((name) => (
          <TextField
            key={name}
            label={tVital(name)}
            unit={LIMITS[name][2] ?? tVital('perMinute')}
            inputMode="decimal"
            maxLength={6}
            value={form[name]}
            error={rangeError(name)}
            onValueChange={(text) => {
              set({ [name]: text.replace(/[^\d.,]/g, '') });
              setUnusual([]);
            }}
          />
        ))}
      </div>
      <AllergyFields form={allergies} onChange={setAllergies} />
      {unusual.length > 0 && (
        <Notice
          tone="warn"
          isAlert
          title={t('unusual', {
            list: unusual.map((name) => tVital(name).toLowerCase()).join(', '),
          })}
        >
          {t('unusualText')}
        </Notice>
      )}
      {error && <Notice tone="danger" isAlert title={error} />}
    </FormDialog>
  );
}
