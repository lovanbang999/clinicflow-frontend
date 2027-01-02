'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/core/Button';
import { SearchBox } from '@/components/core/SearchBox';
import { Person, usePatientLine } from '@/components/clinic/Person';
import { patientsDeskApi, type PatientRow } from '@/features/patients/api/patients-desk';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';

interface PatientPickerProps {
  value: PatientRow | null;
  onValueChange: (patient: PatientRow | null) => void;
  autoFocus?: boolean;
}

const MOST = 8;

/** Finds somebody who has been here before, by name, phone, code or national ID. */
export function PatientPicker({ value, onValueChange, autoFocus }: PatientPickerProps) {
  const t = useTranslations('care.pickPatient');
  const line = usePatientLine();
  const [text, setText] = useState('');
  const query = useDebounce(text.trim(), 250);
  const { data, isLoading } = useApiData<PatientRow[]>(
    () => (query.length < 2 ? Promise.resolve([]) : patientsDeskApi.search(query)),
    [],
    [query],
  );

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
        <Person patient={value} code={value.patientCode} className="flex-1" />
        <Button type="button" variant="secondary" size="sm" onClick={() => onValueChange(null)}>
          {t('change')}
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <SearchBox
        label={t('hint')}
        value={text}
        onValueChange={setText}
        autoFocus={autoFocus}
        isLoading={isLoading || text.trim() !== query}
        suggestions={data.slice(0, MOST).map((patient) => ({
          ...patient,
          label: patient.fullName,
          detail: [patient.patientCode, line(patient), patient.phone].filter(Boolean).join(', '),
        }))}
        onSelect={onValueChange}
      />
    </div>
  );
}
