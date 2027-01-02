'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChoiceField, DateField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { PatientPicker } from '@/features/patients/components/desk/PatientPicker';
import type { PatientRow } from '@/features/patients/api/patients-desk';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { oversightApi, REQUEST_KINDS, type DataRequest, type RequestKind } from '../api/oversight';

interface DialogProps {
  onClose: () => void;
  onDone: () => void;
}

const SHORTEST = 5;

export function NewRequestDialog({ onClose, onDone }: DialogProps) {
  const t = useTranslations('compliance.requests');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const today = getClinicDateString();
  const [patient, setPatient] = useState<PatientRow | null>(null);
  const [form, set] = useForm({ kind: '' as RequestKind | '', detail: '', receivedOn: today });

  const problem = () => {
    if (!patient) return t('form.needPatient');
    if (!form.kind) return t('form.needKind');
    return form.detail.trim().length < SHORTEST && tCare('tooShort', { min: SHORTEST });
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('form.title')}
      submitLabel={t('form.save')}
      isBusy={isBusy}
      blocked={problem()}
      onSubmit={() => {
        const { kind } = form;
        if (!patient || !kind) return;
        void run(
          () =>
            oversightApi.addRequest({
              patientProfileId: patient.id,
              kind,
              detail: form.detail.trim(),
              receivedOn: form.receivedOn || today,
            }),
          { done: t('form.saved'), then: onDone },
        );
      }}
    >
      <PatientPicker value={patient} onValueChange={setPatient} autoFocus />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('form.kind')}
          placeholder={t('form.needKind')}
          options={REQUEST_KINDS.map((kind) => ({ value: kind, label: t(`kind.${kind}`) }))}
          value={form.kind}
          onValueChange={(kind) => set({ kind })}
        />
        <DateField
          label={t('form.receivedOn')}
          max={today}
          value={form.receivedOn}
          onValueChange={(receivedOn) => set({ receivedOn })}
        />
      </div>
      <TextField
        label={t('form.detail')}
        rows={3}
        maxLength={1000}
        value={form.detail}
        onValueChange={(detail) => set({ detail })}
      />
    </FormDialog>
  );
}

function AnswerDialog({ request, onClose, onDone }: DialogProps & { request: DataRequest }) {
  const t = useTranslations('compliance.requests');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ status: 'DONE' as 'DONE' | 'REFUSED', result: '' });
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('answer.title', { number: request.number })}
      description={`${request.patientProfile.fullName}. ${t(`kind.${request.kind}`)}: ${request.detail}`}
      submitLabel={t('answer.save')}
      isBusy={isBusy}
      blocked={form.result.trim().length < SHORTEST && tCare('tooShort', { min: SHORTEST })}
      onSubmit={() =>
        run(
          () =>
            oversightApi.finishRequest(request.id, {
              status: form.status,
              result: form.result.trim(),
            }),
          {
            done: t('answer.saved'),
            then: onDone,
          },
        )
      }
    >
      <ChoiceField
        label={t('answer.status')}
        options={[
          { value: 'DONE' as const, label: t('answer.DONE') },
          { value: 'REFUSED' as const, label: t('answer.REFUSED') },
        ]}
        value={form.status}
        onValueChange={(status) => set({ status })}
      />
      <TextField
        label={t(form.status === 'DONE' ? 'answer.what' : 'answer.why')}
        rows={3}
        maxLength={1000}
        value={form.result}
        onValueChange={(result) => set({ result })}
        autoFocus
      />
    </FormDialog>
  );
}

const TONES = { OPEN: 'waiting', DONE: 'done', REFUSED: 'secondary' } as const;

/** What patients asked about their own data. The law gives each kind a deadline. */
export function DataRequests({
  requests,
  onDone,
}: {
  requests: DataRequest[];
  onDone: () => void;
}) {
  const t = useTranslations('compliance.requests');
  const format = useFormat();
  const [answered, setAnswered] = useState<DataRequest | null>(null);
  const columns: Column<DataRequest>[] = [
    {
      key: 'what',
      header: t('columns.what'),
      className: '@max-2xl:basis-full',
      cell: ({ kind, detail, number, result }) => (
        <>
          <p className="font-semibold">{[number, t(`kind.${kind}`)].join(', ')}</p>
          <p className="text-sm text-muted-foreground">{detail}</p>
          {result && <p className="mt-1 text-sm">{result}</p>}
        </>
      ),
    },
    {
      key: 'from',
      header: t('columns.from'),
      cell: ({ patientProfile }) => patientProfile.fullName,
    },
    {
      key: 'due',
      header: t('columns.due'),
      className: 'whitespace-nowrap',
      cell: ({ dueOn, receivedAt, isLate }) => (
        <>
          <p className={isLate ? 'font-semibold text-destructive' : undefined}>
            {format.date(dueOn)}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('received', { date: format.date(receivedAt) })}
          </p>
        </>
      ),
    },
    {
      key: 'state',
      header: t('columns.state'),
      cell: ({ status, isLate, resolvedBy }) => (
        <>
          <Badge variant={isLate ? 'destructive' : TONES[status]}>
            {isLate ? t('late') : t(`status.${status}`)}
          </Badge>
          {resolvedBy && <p className="mt-1 text-sm text-muted-foreground">{resolvedBy}</p>}
        </>
      ),
    },
    {
      key: 'actions',
      header: t('finish'),
      align: 'right',
      isAction: true,
      cell: (request) =>
        request.status === 'OPEN' && (
          <Button
            size="sm"
            aria-label={`${t('finish')}: ${request.number}`}
            onClick={() => setAnswered(request)}
          >
            {t('finish')}
          </Button>
        ),
    },
  ];
  return (
    <>
      <ListTable label={t('form.title')} columns={columns} rows={requests} />
      {answered && (
        <AnswerDialog
          request={answered}
          onClose={() => setAnswered(null)}
          onDone={() => {
            setAnswered(null);
            onDone();
          }}
        />
      )}
    </>
  );
}
