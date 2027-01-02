'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChoiceField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import type { PayMethod, VisitDetail } from '@/types';
import { METHODS, sumOf } from './PayDialog';

interface RefundDialogProps {
  visit: VisitDetail;
  hasShift: boolean;
  onClose: () => void;
  onDone: (receiptId: string) => void;
}

/** Gives back what was paid and will not be done. */
export function RefundDialog({ visit, hasShift, onClose, onDone }: RefundDialogProps) {
  const t = useTranslations('cashier.refundDialog');
  const tDialog = useTranslations('cashier.dialog');
  const tCare = useTranslations('care');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [form, set] = useForm({ method: 'CASH' as PayMethod, note: '' });
  const charges = visit.charges.filter(({ refundDue }) => refundDue);
  const amount = sumOf(charges);

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { name: visit.patientProfile.fullName })}
      description={visit.code}
      submitLabel={t('confirm', { amount: format.money(amount) })}
      isBusy={isBusy}
      blocked={
        (form.method === 'CASH' && !hasShift && tDialog('openShift')) ||
        (form.note.trim().length < 5 && tCare('tooShort', { min: 5 }))
      }
      onSubmit={() =>
        run(
          () =>
            visitsApi.refund(visit.id, {
              chargeIds: charges.map(({ id }) => id),
              amount,
              method: form.method,
              note: form.note.trim(),
              idempotencyKey,
            }),
          {
            done: t('done', { amount: format.money(amount) }),
            then: ({ receiptId }) => onDone(receiptId),
          },
        )
      }
    >
      <div className="grid gap-2">
        {charges.map((charge) => (
          <MoneyRow key={charge.id} label={charge.name} amount={Number(charge.amount)} />
        ))}
      </div>
      <ChoiceField
        label={tDialog('method')}
        value={form.method}
        onValueChange={(method) => set({ method })}
        options={METHODS.map((value) => ({ value, label: tMethod(value) }))}
      />
      <TextField
        label={t('reason')}
        value={form.note}
        onValueChange={(note) => set({ note })}
        maxLength={500}
      />
      <p className="text-sm text-muted-foreground">{t('invoiced')}</p>
    </FormDialog>
  );
}
