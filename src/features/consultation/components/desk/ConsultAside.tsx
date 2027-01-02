'use client';

import { useTranslations } from 'next-intl';
import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { TextLink } from '@/components/core/TextLink';
import { PlainButton } from '@/components/core/PlainButton';
import { Facts } from '@/components/core/Facts';
import { Panel } from '@/components/core/Panel';
import { Icon } from '@/components/core/Icon';
import { medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import type { RecordGaps, RequiredField } from '@/features/visits/api/visits';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import type { VisitDetail } from '@/types';

/** What is still missing, each with a way to the place where it goes. */
export function Checklist({
  gaps,
  onOpen,
}: {
  gaps: RecordGaps;
  onOpen: (field: RequiredField) => void;
}) {
  const t = useTranslations('consult');
  const { required, advised } = gaps;
  return (
    <Panel title={t('check.title')}>
      {required.length ? (
        <>
          <p className="mb-1 text-sm text-muted-foreground">{t('check.must')}</p>
          <ul>
            {required.map((field) => (
              <li key={field}>
                <PlainButton
                  onClick={() => onOpen(field)}
                  className="flex min-h-10 w-full items-center gap-2 rounded-lg font-medium text-destructive hover:underline"
                >
                  <Icon icon={WarningCircleIcon} active size={18} />
                  {t(`gaps.${field}`)}
                </PlainButton>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="flex items-center gap-2 font-medium text-done">
          <Icon icon={CheckCircleIcon} active size={18} />
          {t('check.complete')}
        </p>
      )}
      {advised.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          {t('check.advised', {
            list: advised.map((field) => t(`gaps.${field}`).toLowerCase()).join(', '),
          })}
        </p>
      )}
    </Panel>
  );
}

interface PastVisit {
  id: string;
  visitId?: string | null;
  createdAt: string;
  diagnosisCode?: string | null;
  diagnosisName?: string | null;
}

const PAST_SHOWN = 3;

export function PatientPanel({ visit }: { visit: VisitDetail }) {
  const t = useTranslations('consult.patient');
  const format = useFormat();
  const { patientProfile: patient } = visit;
  const { data: past } = useApiData<PastVisit[]>(
    async () => {
      const { visits } = (await medicalRecordsApi.getPatientHistory(
        patient.id,
        1,
        PAST_SHOWN + 1,
      )) as {
        visits: PastVisit[];
      };
      return visits.filter(({ visitId }) => visitId !== visit.id).slice(0, PAST_SHOWN);
    },
    [],
    [patient.id, visit.id],
  );
  const reason = visit.booking?.patientNotes ?? visit.patientNotes;
  const facts: [string, string | null | undefined][] = [
    [t('code'), patient.patientCode],
    [t('occupation'), patient.occupation],
    [t('nationalId'), patient.nationalId],
    [t('address'), patient.address],
    [t('reason'), reason],
  ];

  return (
    <Panel title={t('title')} data-jump="patient">
      <Facts facts={facts.filter((fact): fact is [string, string] => !!fact[1])} />
      {past.length > 0 && (
        <>
          <h3 className="mt-4 mb-1 text-sm font-medium text-muted-foreground">{t('past')}</h3>
          <ul className="divide-y divide-border">
            {past.map(({ id, visitId, createdAt, diagnosisCode, diagnosisName }) => {
              const text =
                [diagnosisCode, diagnosisName].filter(Boolean).join(' ') || t('noDiagnosis');
              return (
                <li key={id} className="py-2">
                  <p className="text-sm text-muted-foreground">{format.date(createdAt)}</p>
                  {visitId ? (
                    <TextLink href={`/staff/record/${visitId}`} tone="plain">
                      {text}
                    </TextLink>
                  ) : (
                    <p className="font-medium">{text}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
}

export function CostsPanel({ visit }: { visit: VisitDetail }) {
  const t = useTranslations('consult.costs');
  const format = useFormat();
  const charges = visit.charges.filter(({ status }) => status !== 'DROPPED');
  if (!charges.length) return null;
  return (
    <Panel title={t('title')}>
      <ul className="grid gap-2">
        {charges.map(({ id, name, amount, status }) => (
          <li key={id} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p>{name}</p>
              <p className="text-sm text-muted-foreground">{t(status)}</p>
            </div>
            <span className="font-medium whitespace-nowrap">{format.money(amount)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
