'use client';

import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { validateEmail } from '@/lib/utils/validators';
import { cashApi, type DayReceipt, type TaxInvoice } from '../api/cash';

const TAX_CODE = /^(\d{10}|\d{12}|\d{13})$/;

interface BuyerDialogProps {
  patientName: string;
  receiptIds?: string[];
  /** The wrong invoice that this one takes the place of. */
  replaces?: TaxInvoice;
  onClose: () => void;
  onDone: () => void;
}

/** An invoice for one patient, or the correct one in place of a wrong one. */
export function BuyerDialog({
  patientName,
  receiptIds = [],
  replaces,
  onClose,
  onDone,
}: BuyerDialogProps) {
  const t = useTranslations('cashier.invoice');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({
    name: replaces?.buyerName ?? patientName,
    taxCode: replaces?.buyerTaxCode ?? '',
    address: replaces?.buyerAddress ?? '',
    email: replaces?.buyerEmail ?? '',
    reason: '',
  });
  const taxCode = form.taxCode.replace(/[\s-]/g, '');

  const blocked = () => {
    if (!form.name.trim()) return t('buyerNeeded');
    if (taxCode && !TAX_CODE.test(taxCode)) return t('taxCodeWrong');
    if (taxCode && !form.address.trim()) return t('addressNeeded');
    if (form.email && !validateEmail(form.email.trim())) return t('emailWrong');
    return !!replaces && form.reason.trim().length < 5 && tCare('tooShort', { min: 5 });
  };

  const save = () => {
    const buyer = {
      buyerName: form.name.trim(),
      buyerTaxCode: taxCode || undefined,
      buyerAddress: form.address.trim() || undefined,
      buyerEmail: form.email.trim() || undefined,
    };
    return replaces
      ? cashApi.replaceInvoice(replaces.id, { ...buyer, reason: form.reason.trim() })
      : cashApi.invoiceForOne({ ...buyer, receiptIds });
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={
        replaces
          ? t('replaceTitle', { number: replaces.number })
          : t('singleTitle', { name: patientName })
      }
      description={`${t('noDisease')} ${t('legal')}`}
      submitLabel={t(replaces ? 'replace' : 'make')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          async () => {
            const invoice = await save();
            return invoice;
          },
          {
            then: () => {
              onClose();
              onDone();
            },
          },
        )
      }
    >
      <TextField
        label={t('buyer')}
        value={form.name}
        onValueChange={(name) => set({ name })}
        maxLength={200}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('taxCode')}
          inputMode="numeric"
          value={form.taxCode}
          onValueChange={(next) => set({ taxCode: next })}
          maxLength={16}
        />
        <TextField
          label={t('email')}
          type="email"
          value={form.email}
          onValueChange={(email) => set({ email })}
        />
      </div>
      <TextField
        label={t('address')}
        value={form.address}
        onValueChange={(address) => set({ address })}
        maxLength={300}
      />
      {replaces && (
        <TextField
          label={t('replaceReason')}
          value={form.reason}
          onValueChange={(reason) => set({ reason })}
          maxLength={500}
        />
      )}
    </FormDialog>
  );
}

export function DailyDialog({
  day,
  amount,
  onClose,
  onDone,
}: {
  day: string;
  amount: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('cashier.invoice');
  const format = useFormat();
  const { run, isBusy } = useAction();
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('dailyTitle')}
      description={t('dailyText', { amount: format.money(amount) })}
      submitLabel={t('daily')}
      isBusy={isBusy}
      onSubmit={() =>
        run(() => cashApi.invoiceForDay(day), {
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <Notice title={t('legal')} />
    </FormDialog>
  );
}

export function AdjustDialog({
  refund,
  invoice,
  onClose,
  onDone,
}: {
  refund: DayReceipt;
  invoice: TaxInvoice;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('cashier.invoice');
  const tCare = useTranslations('care');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ reason: refund.note ?? '' });
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('adjustTitle')}
      description={t('adjustText', { amount: format.money(refund.amount), number: invoice.number })}
      submitLabel={t('adjust')}
      isBusy={isBusy}
      blocked={form.reason.trim().length < 5 && tCare('tooShort', { min: 5 })}
      onSubmit={() =>
        run(
          () =>
            cashApi.adjustInvoice(invoice.id, { refundId: refund.id, reason: form.reason.trim() }),
          {
            then: () => {
              onClose();
              onDone();
            },
          },
        )
      }
    >
      <TextField
        label={tCare('reason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
    </FormDialog>
  );
}
