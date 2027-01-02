'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { SearchBox } from '@/components/core/SearchBox';
import {
  medicalRecordsApi,
  type ICD10Record,
} from '@/features/medical-records/api/medical-records';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';
import { routing } from '@/i18n/routing';

/** The record keeps the ministry's Vietnamese name, in whatever language the doctor searches. */
export function DiseasePicker({
  label,
  onPick,
}: {
  label: string;
  onPick: (disease: { code: string; name: string }) => void;
}) {
  const locale = useLocale();
  const [text, setText] = useState('');
  const query = useDebounce(text.trim(), 250);
  const { data, isLoading } = useApiData<ICD10Record[]>(
    async () => (query.length < 2 ? [] : medicalRecordsApi.searchICD10(query)),
    [],
    [query],
  );
  return (
    <SearchBox
      label={label}
      value={text}
      onValueChange={setText}
      isLoading={isLoading || text.trim() !== query}
      suggestions={data.map(({ code, name, nameEn }) => ({
        id: code,
        name,
        label: `${code} ${locale === routing.defaultLocale ? name : nameEn || name}`,
        detail: locale !== routing.defaultLocale && nameEn ? name : undefined,
      }))}
      onSelect={({ id, name }) => {
        setText('');
        onPick({ code: id, name });
      }}
    />
  );
}
