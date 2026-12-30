'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { XIcon } from '@phosphor-icons/react';
import { Notice } from '@/components/clinic/Notice';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { SearchBox } from '@/components/ui/search-box';
import { medicalRecordsApi, type ICD10Record } from '@/features/medical-records/api/medical-records';
import type { RecordGaps } from '@/features/visits/api/visits';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';
import { routing } from '@/i18n/routing';
import type { RecordDraft } from '../../hooks/useRecordDraft';

/** The record keeps the ministry's Vietnamese name, in whatever language the doctor searches. */
function DiseasePicker({ label, onPick }: { label: string; onPick: (disease: { code: string; name: string }) => void }) {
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

interface DiagnosisSectionProps {
  draft: RecordDraft;
  gaps: RecordGaps | null;
  canEdit: boolean;
}

export function DiagnosisSection({ draft: { form, set }, gaps, canEdit }: DiagnosisSectionProps) {
  const t = useTranslations('consult');
  const others = form.secondaryDiagnoses ?? [];

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <p className="text-sm font-medium">{t('fields.diagnosisCode')}</p>
        {form.diagnosisName ? (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3">
            <p className="font-semibold">{[form.diagnosisCode, form.diagnosisName].filter(Boolean).join(' ')}</p>
            {canEdit && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => set({ diagnosisCode: '', diagnosisName: '' })}
              >
                {t('diagnosis.change')}
              </Button>
            )}
          </div>
        ) : (
          canEdit && (
            <DiseasePicker
              label={t('diagnosis.search')}
              onPick={({ code, name }) => set({ diagnosisCode: code, diagnosisName: name })}
            />
          )
        )}
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-medium">{t('fields.secondaryDiagnoses')}</p>
        {others.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {others.map(({ code, name }) => (
              <li key={code} className="flex items-center gap-1 rounded-full bg-fill py-1 pr-1 pl-3.5">
                {code} {name}
                {canEdit && (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('diagnosis.remove', { name })}
                    onClick={() => set({ secondaryDiagnoses: others.filter((other) => other.code !== code) })}
                  >
                    <Icon icon={XIcon} size={14} />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {canEdit && (
          <DiseasePicker
            label={t('diagnosis.add')}
            onPick={(disease) => {
              if (disease.code !== form.diagnosisCode && !others.some(({ code }) => code === disease.code)) {
                set({ secondaryDiagnoses: [...others, disease] });
              }
            }}
          />
        )}
      </div>
      {gaps?.notifiable.map(({ code, name }) => (
        <Notice key={code} tone="warn" title={t('diagnosis.notifiable', { name })}>
          {t('diagnosis.notifiableText')}
        </Notice>
      ))}
    </div>
  );
}
