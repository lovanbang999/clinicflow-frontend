'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import {
  officialFrequency,
  ROUTES,
  type FrequencyCode,
  type RouteCode,
  type TimingCode,
  FREQUENCIES,
  TIMINGS,
} from '@/features/medical-records/utils/prescription';
import type { MedicineInput } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useForm } from '@/hooks/useForm';
import { ApiError } from '@/lib/api/client';
import { proposeQuantity } from '../../utils/medicine';

const TYPED = 'TYPED';
const ANY_TIME = 'ANY_TIME';

/** Refused by the backend until the doctor says why. */
export interface MedicineProblem {
  kind: 'ALLERGY' | 'INTERACTION';
  text: string;
}

export const medicineProblemOf = (error: Error, text: string): MedicineProblem | null => {
  const code = error instanceof ApiError ? error.messageCode : undefined;
  if (code === 'PRESCRIPTION.ALLERGY') return { kind: 'ALLERGY', text };
  return code === 'PRESCRIPTION.INTERACTION' ? { kind: 'INTERACTION', text } : null;
};

interface MedicineDialogProps {
  start: MedicineInput;
  problem?: MedicineProblem | null;
  onClose: () => void;
  onSave: (item: MedicineInput) => Promise<unknown>;
  onDone: () => void;
}

/** How one medicine is taken. Everything a prescription has to say by law. */
export function MedicineDialog({
  start,
  problem: known = null,
  onClose,
  onSave,
  onDone,
}: MedicineDialogProps) {
  const t = useTranslations('consult.medicine');
  const tUse = useTranslations('domain.prescription');
  const tCare = useTranslations('care');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [problem, setProblem] = useState(known);
  const [error, setError] = useState<string | null>(null);
  const [form, set] = useForm(() => ({
    dosage: start.dosage,
    route: (start.routeCode ?? '') as RouteCode | '',
    frequency: (start.frequencyCode ?? (start.frequency ? TYPED : '')) as
      FrequencyCode | typeof TYPED | '',
    typed: start.frequencyCode ? '' : start.frequency,
    timing: (start.timingCode ?? ANY_TIME) as TimingCode | typeof ANY_TIME,
    days: start.durationDays ? String(start.durationDays) : '',
    quantity: start.quantity ? String(start.quantity) : '',
    isOwnQuantity: !!start.quantity,
    instructions: start.instructions ?? '',
    allergyReason: start.allergyReason ?? '',
    interactionReason: start.interactionReason ?? '',
  }));

  const change = (next: Partial<typeof form>) => {
    const after = { ...form, ...next };
    const proposed = after.isOwnQuantity
      ? null
      : proposeQuantity(after.dosage, after.frequency || undefined, Number(after.days));
    set(proposed ? { ...next, quantity: String(proposed) } : next);
  };

  const frequency =
    form.frequency && form.frequency !== TYPED
      ? officialFrequency(form.frequency)
      : form.typed.trim();
  const isComplete =
    form.dosage.trim() &&
    form.route &&
    frequency &&
    Number(form.days) > 0 &&
    Number(form.quantity) > 0;
  const reason = problem?.kind === 'ALLERGY' ? form.allergyReason : form.interactionReason;
  const digits = (text: string) => text.replace(/\D/g, '').slice(0, 4);

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('editTitle', { name: start.medicineName })}
      submitLabel={tCare('save')}
      isBusy={isBusy}
      blocked={
        !isComplete
          ? t('fill')
          : !!problem && reason.trim().length < 5 && tCare('tooShort', { min: 5 })
      }
      onSubmit={() =>
        run(
          () =>
            onSave({
              medicineId: start.medicineId,
              medicineName: start.medicineName,
              dosage: form.dosage.trim(),
              frequency,
              routeCode: form.route || undefined,
              frequencyCode:
                form.frequency && form.frequency !== TYPED ? form.frequency : undefined,
              timingCode: form.timing === ANY_TIME ? undefined : form.timing,
              durationDays: Number(form.days),
              quantity: Number(form.quantity),
              unit: start.unit,
              instructions: form.instructions.trim() || undefined,
              allergyReason: form.allergyReason.trim() || undefined,
              interactionReason: form.interactionReason.trim() || undefined,
            }),
          {
            isQuiet: true,
            then: onDone,
            onError: (failure) => {
              const text = errorText(failure);
              const found = medicineProblemOf(failure, text);
              if (found) setProblem(found);
              setError(found ? null : text);
            },
          },
        )
      }
    >
      {error && <Notice tone="danger" isAlert title={error} />}
      {problem && <Notice tone="danger" isAlert title={problem.text} />}
      {(problem?.kind === 'ALLERGY' || form.allergyReason) && (
        <TextField
          label={t('allergyReason')}
          value={form.allergyReason}
          onValueChange={(allergyReason) => set({ allergyReason })}
          maxLength={500}
        />
      )}
      {(problem?.kind === 'INTERACTION' || form.interactionReason) && (
        <TextField
          label={t('interactionReason')}
          value={form.interactionReason}
          onValueChange={(interactionReason) => set({ interactionReason })}
          maxLength={500}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('dosage')}
          hint={t('dosageHint')}
          value={form.dosage}
          onValueChange={(dosage) => change({ dosage })}
          maxLength={100}
          autoFocus
        />
        <SelectField
          label={t('route')}
          value={form.route}
          onValueChange={(route) => set({ route })}
          options={ROUTES.map((value) => ({ value, label: tUse(`route.${value}`) }))}
        />
        <SelectField
          label={t('frequency')}
          value={form.frequency}
          onValueChange={(next) => change({ frequency: next })}
          options={[
            ...FREQUENCIES.map((value) => ({ value, label: tUse(`frequency.${value}`) })),
            { value: TYPED, label: t('typed') },
          ]}
        />
        {form.frequency === TYPED && (
          <TextField
            label={t('typedFrequency')}
            value={form.typed}
            onValueChange={(typed) => set({ typed })}
            maxLength={100}
          />
        )}
        <SelectField
          label={t('timing')}
          value={form.timing}
          onValueChange={(timing) => set({ timing })}
          options={[
            { value: ANY_TIME, label: t('anyTime') },
            ...TIMINGS.map((value) => ({ value, label: tUse(`timing.${value}`) })),
          ]}
        />
        <TextField
          label={t('days')}
          inputMode="numeric"
          value={form.days}
          onValueChange={(days) => change({ days: digits(days) })}
        />
        <TextField
          label={t('quantity')}
          unit={start.unit}
          inputMode="numeric"
          value={form.quantity}
          onValueChange={(quantity) => set({ quantity: digits(quantity), isOwnQuantity: true })}
        />
        <TextField
          label={t('instructions')}
          value={form.instructions}
          onValueChange={(instructions) => set({ instructions })}
          maxLength={500}
          className="sm:col-span-2"
        />
      </div>
    </FormDialog>
  );
}
