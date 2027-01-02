'use client';

import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { DISCOUNT_REASONS, type DiscountReason, type VisitDetail } from '@/types';

const LEVELS = [10, 20, 30, 50, 100];

interface DiscountDialogProps {
  visit: VisitDetail;
  /** The most a cashier may give without asking, in percent. */
  limit: number;
  onClose: () => void;
  onDone: (visit: VisitDetail) => void;
}

export function DiscountDialog({ visit, limit, onClose, onDone }: DiscountDialogProps) {
  const t = useTranslations('cashier.discount');
  const tReason = useTranslations('care.discountReasons');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ percent: '', reason: '' as DiscountReason | '', note: '' });
  const percent = Number(form.percent);
  const needsOwner = percent > limit;
  const before = visit.charges
    .filter(({ status, kind }) => status === 'UNPAID' && kind !== 'MEDICINE')
    .reduce((sum, { listPrice, quantity }) => sum + Number(listPrice) * quantity, 0);

  const save = async () => {
    const choice = { percent, reason: form.reason as DiscountReason };
    if (!needsOwner) return visitsApi.discount(visit.id, choice);
    return visitsApi.askDiscount(visit.id, { ...choice, note: form.note.trim() || undefined });
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={visit.patientProfile.fullName}
      submitLabel={t(needsOwner ? 'ask' : 'apply')}
      isBusy={isBusy}
      blocked={
        !percent || !form.reason
          ? t('choose')
          : form.reason === 'OTHER' && form.note.trim().length < 5 && t('noteNeeded')
      }
      onSubmit={() =>
        run(save, { done: needsOwner ? t('asked') : t('applied', { percent }), then: onDone })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('percent')}
          value={form.percent}
          onValueChange={(next) => set({ percent: next })}
          options={LEVELS.map((level) => ({
            value: String(level),
            label: level === 100 ? t('free') : `${level}%`,
          }))}
        />
        <SelectField
          label={t('reason')}
          value={form.reason}
          onValueChange={(reason) => set({ reason })}
          options={DISCOUNT_REASONS.map((value) => ({ value, label: tReason(value) }))}
        />
      </div>
      {(needsOwner || form.reason === 'OTHER') && (
        <TextField
          label={t('note')}
          value={form.note}
          onValueChange={(note) => set({ note })}
          maxLength={500}
        />
      )}
      <p className="text-muted-foreground">
        {percent > 0 &&
          `${t('result', { before: format.money(before), after: format.money(before * (1 - percent / 100)) })}. `}
        {t('noMedicine')} {needsOwner && t('needsOwner')}
      </p>
    </FormDialog>
  );
}
