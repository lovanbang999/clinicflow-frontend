'use client';

import { useTranslations } from 'next-intl';
import { ChoiceField, TextField } from '@/components/core/fields';
import { BirthDateInput } from '@/components/core/BirthDateInput';
import type { NewPatient } from '@/features/patients/api/patients-desk';
import { validatePhone } from '@/lib/utils/validators';
import type { Gender } from '@/types';

export interface PersonForm {
  fullName: string;
  dateOfBirth: string;
  gender: Gender | '';
  phone: string;
  nationalId: string;
  sharesPhone: boolean;
}

export const EMPTY_PERSON: PersonForm = {
  fullName: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  nationalId: '',
  sharesPhone: false,
};

type Missing = 'nameNeeded' | 'birthNeeded' | 'genderNeeded' | 'phoneWrong' | 'nationalIdWrong';

const NATIONAL_ID = /^\d{12}$/;

/** What is still wrong with the form, as a key of `patientDesk.form`. */
export function missingIn({
  fullName,
  dateOfBirth,
  gender,
  phone,
  nationalId,
}: PersonForm): Missing | null {
  if (fullName.trim().length < 2) return 'nameNeeded';
  if (!dateOfBirth) return 'birthNeeded';
  if (!gender) return 'genderNeeded';
  if (phone && !validatePhone(phone)) return 'phoneWrong';
  if (nationalId && !NATIONAL_ID.test(nationalId)) return 'nationalIdWrong';
  return null;
}

export const toNewPatient = (form: PersonForm): NewPatient => ({
  fullName: form.fullName.trim(),
  dateOfBirth: form.dateOfBirth,
  gender: form.gender as Gender,
  phone: form.phone.replace(/\s/g, '') || undefined,
  nationalId: form.nationalId || undefined,
  sharesPhone: form.sharesPhone || undefined,
});

/** Who somebody is: the least the desk has to know. */
export function PatientFields({
  form,
  onChange,
}: {
  form: PersonForm;
  onChange: (change: Partial<PersonForm>) => void;
}) {
  const t = useTranslations('patientDesk.form');
  const tGender = useTranslations('domain.gender');

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label={t('fullName')}
        value={form.fullName}
        onValueChange={(fullName) => onChange({ fullName })}
        maxLength={100}
        className="sm:col-span-2"
      />
      <BirthDateInput
        label={t('dateOfBirth')}
        value={form.dateOfBirth}
        onValueChange={(dateOfBirth) => onChange({ dateOfBirth })}
        required
      />
      <ChoiceField
        label={t('gender')}
        value={form.gender}
        onValueChange={(gender) => onChange({ gender })}
        options={(['FEMALE', 'MALE', 'OTHER'] as const).map((value) => ({
          value,
          label: tGender(value),
        }))}
      />
      <TextField
        label={t('phone')}
        type="tel"
        inputMode="tel"
        value={form.phone}
        onValueChange={(phone) => onChange({ phone })}
        maxLength={15}
        error={
          form.phone.replace(/\s/g, '').length >= 10 &&
          !validatePhone(form.phone) &&
          t('phoneWrong')
        }
      />
      <TextField
        label={t('nationalId')}
        inputMode="numeric"
        value={form.nationalId}
        onValueChange={(nationalId) => onChange({ nationalId: nationalId.replace(/\D/g, '') })}
        maxLength={12}
      />
    </div>
  );
}
