'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { visitsApi, type MedicineInput } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useForm } from '@/hooks/useForm';
import type { Prescription, VisitDetail } from '@/types';
import { toMedicineInput } from '../../utils/medicine';
import { MedicineDialog, medicineProblemOf, type MedicineProblem } from './MedicineDialog';
import { MedicineList, MedicinePicker } from './MedicineList';

const KINDS = ['more', 'correction', 'late'] as const;
const MIN_TEXT = 5;

interface RecordDialogProps {
  visit: VisitDetail;
  onClose: () => void;
  onDone: (visit: VisitDetail) => void;
}

export function AddendumDialog({ visit, onClose, onDone }: RecordDialogProps) {
  const t = useTranslations('emrRecord.addendum');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ kind: 'more' as (typeof KINDS)[number], content: '' });
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('text')}
      submitLabel={t('sign')}
      isBusy={isBusy}
      blocked={form.content.trim().length < MIN_TEXT && tCare('tooShort', { min: MIN_TEXT })}
      onSubmit={() =>
        run(
          () =>
            visitsApi.addAddendum(visit.id, {
              reason: t(`kinds.${form.kind}`),
              content: form.content.trim(),
            }),
          { done: t('done'), then: onDone },
        )
      }
    >
      <SelectField
        label={t('kind')}
        value={form.kind}
        onValueChange={(kind) => set({ kind })}
        options={KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))}
      />
      <TextField
        label={t('content')}
        rows={4}
        value={form.content}
        onValueChange={(content) => set({ content })}
      />
    </FormDialog>
  );
}

const isComplete = ({ dosage, routeCode, frequency, durationDays, quantity }: MedicineInput) =>
  !!dosage && !!routeCode && !!frequency && !!durationDays && quantity > 0;

interface ReplaceDialogProps extends RecordDialogProps {
  prescription: Prescription;
}

/** A signed prescription never changes: a new one takes its place. */
export function ReplaceDialog({ visit, prescription, onClose, onDone }: ReplaceDialogProps) {
  const t = useTranslations('emrRecord.replace');
  const tCare = useTranslations('care');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const question = visit.medicineQuestions.find(({ answeredAt }) => !answeredAt);
  const [start] = useState(() => prescription.items.map(toMedicineInput));
  const [items, setItems] = useState(start);
  const [form, set] = useForm({ reason: question?.question ?? '', hasTold: false });
  const [editing, setEditing] = useState<{ index: number; problem: MedicineProblem | null } | null>(
    null,
  );
  const [picked, setPicked] = useState<MedicineInput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wasGiven = prescription.dispenseStatus === 'DISPENSED';
  const wasPaid = visit.charges.some(
    ({ kind, status }) => kind === 'MEDICINE' && status === 'PAID',
  );
  const incomplete = items.find((item) => !isComplete(item));

  const blocked = () => {
    if (!items.length) return t('needOne');
    if (incomplete) return t('incomplete', { name: incomplete.medicineName });
    if (JSON.stringify(items) === JSON.stringify(start)) return t('same');
    if (form.reason.trim().length < MIN_TEXT)
      return `${t('reason')}: ${tCare('tooShort', { min: MIN_TEXT })}`;
    return wasGiven && !form.hasTold && t('tellFirst');
  };

  const send = () =>
    run(
      () =>
        visitsApi.replacePrescription(visit.id, {
          items,
          reason: form.reason.trim(),
          notes: prescription.notes ?? undefined,
          accompaniedBy: prescription.accompaniedBy ?? undefined,
        }),
      {
        done: t('done'),
        then: onDone,
        isQuiet: true,
        onError: (failure) => {
          const text = errorText(failure);
          const problem = medicineProblemOf(failure, text);
          const name = (failure as { params?: Record<string, unknown> }).params?.medicine;
          const index = items.findIndex(({ medicineName }) => medicineName === name);
          setError(text);
          if (problem && index >= 0) setEditing({ index, problem });
        },
      },
    );

  if (editing || picked) {
    const index = editing?.index ?? items.length;
    return (
      <MedicineDialog
        start={picked ?? items[index]}
        problem={editing?.problem}
        onClose={() => {
          setEditing(null);
          setPicked(null);
        }}
        onSave={async (item) => {
          setItems(
            index < items.length
              ? items.map((old, i) => (i === index ? item : old))
              : [...items, item],
          );
          setError(null);
        }}
        onDone={() => {
          setEditing(null);
          setPicked(null);
        }}
      />
    );
  }

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('text', { code: prescription.code ?? '' })}
      submitLabel={t('sign')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={send}
    >
      {error && <Notice tone="danger" isAlert title={error} />}
      {question && <Notice tone="warn" title={t('asked', { question: question.question })} />}
      <MedicineList
        items={items}
        onEdit={(index) => setEditing({ index, problem: null })}
        onRemove={(index) => setItems(items.filter((_, i) => i !== index))}
      />
      <MedicinePicker
        onPick={(medicine) => {
          const index = items.findIndex(
            ({ medicineName }) => medicineName === medicine.medicineName,
          );
          if (index < 0) setPicked(medicine);
          else setEditing({ index, problem: null });
        }}
      />
      <TextField
        label={t('reason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
      {wasGiven ? (
        <>
          <Notice tone="warn" title={t('given')} />
          <CheckField
            label={t('told')}
            checked={form.hasTold}
            onCheckedChange={(hasTold) => set({ hasTold })}
          />
        </>
      ) : (
        wasPaid && <Notice tone="warn" title={t('paid')} />
      )}
    </FormDialog>
  );
}
