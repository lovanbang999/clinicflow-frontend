'use client';

import { useTranslations } from 'next-intl';
import { ChoiceField, DateField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { stockApi, type Batch, type BatchDetail, type StockedMedicine } from '../api/stock';

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 7);

interface DialogProps {
  onClose: () => void;
  onDone: () => void;
}

export function ReceiveDialog({
  medicine,
  onClose,
  onDone,
}: DialogProps & { medicine: StockedMedicine }) {
  const t = useTranslations('dispensary.stock');
  const tColumn = useTranslations('dispensary.columns');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ quantity: '', lot: '', expiry: '', bill: '' });
  const isComplete =
    Number(form.quantity) > 0 && form.lot.trim() && form.expiry && form.bill.trim();

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('receiveTitle', { name: medicine.genericName })}
      submitLabel={t('receive')}
      isBusy={isBusy}
      blocked={!isComplete && t('fill')}
      onSubmit={() =>
        run(
          () =>
            stockApi.receive({
              medicineId: medicine.id,
              lot: form.lot.trim(),
              expiry: form.expiry,
              quantity: Number(form.quantity),
              supplierBill: form.bill.trim(),
            }),
          { done: t('received'), then: onDone },
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('quantity')}
          unit={medicine.defaultUnit}
          inputMode="numeric"
          value={form.quantity}
          onValueChange={(text) => set({ quantity: digits(text) })}
        />
        <TextField
          label={tColumn('lot')}
          value={form.lot}
          onValueChange={(lot) => set({ lot })}
          maxLength={50}
        />
        <DateField
          label={tColumn('expiry')}
          min={getClinicDateString()}
          value={form.expiry}
          onValueChange={(expiry) => set({ expiry })}
        />
        <TextField
          label={t('bill')}
          value={form.bill}
          onValueChange={(bill) => set({ bill })}
          maxLength={50}
        />
      </div>
    </FormDialog>
  );
}

export function CountDialog({ batch, onClose, onDone }: DialogProps & { batch: Batch }) {
  const t = useTranslations('dispensary.stock');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ counted: '', reason: '' });
  const differs = form.counted !== '' && Number(form.counted) !== batch.quantity;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('countTitle', { lot: batch.lot })}
      description={t('countText', { quantity: batch.quantity })}
      submitLabel={tCare('save')}
      isBusy={isBusy}
      blocked={
        form.counted === ''
          ? t('enterCount')
          : differs &&
            form.reason.trim().length < 3 &&
            `${t('reason')}: ${tCare('tooShort', { min: 3 })}`
      }
      onSubmit={() =>
        run(
          () =>
            stockApi.count(batch.id, {
              counted: Number(form.counted),
              reason: form.reason.trim() || undefined,
            }),
          { done: t('countDone'), then: onDone },
        )
      }
    >
      <TextField
        label={t('counted')}
        inputMode="numeric"
        value={form.counted}
        onValueChange={(text) => set({ counted: digits(text) })}
        autoFocus
      />
      {differs && (
        <TextField
          label={t('reason')}
          value={form.reason}
          onValueChange={(reason) => set({ reason })}
          maxLength={500}
        />
      )}
    </FormDialog>
  );
}

/** Locks a batch. After that nobody can hand it out or receive it. */
export function HoldDialog({ detail, onClose, onDone }: DialogProps & { detail: BatchDetail }) {
  const t = useTranslations('dispensary.batch');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ reason: '', document: '' });
  const { batch, recipients } = detail;

  return (
    <FormDialog
      isOpen
      isDestructive
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('holdTitle', { lot: batch.lot })}
      description={t('holdText', { left: batch.quantity, count: recipients.length })}
      submitLabel={t('hold')}
      isBusy={isBusy}
      blocked={
        form.reason.trim().length < 5
          ? tCare('tooShort', { min: 5 })
          : !form.document.trim() && `${t('holdDocument')}: ${tCare('required')}`
      }
      onSubmit={() =>
        run(
          () =>
            stockApi.hold(batch.id, { reason: form.reason.trim(), document: form.document.trim() }),
          {
            done: t('held'),
            then: onDone,
          },
        )
      }
    >
      <TextField
        label={t('holdReason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
      <TextField
        label={t('holdDocument')}
        value={form.document}
        onValueChange={(document) => set({ document })}
        maxLength={100}
      />
    </FormDialog>
  );
}

export function RecallCallDialog({
  batchId,
  recipient,
  onClose,
  onDone,
}: DialogProps & { batchId: string; recipient: BatchDetail['recipients'][number] }) {
  const t = useTranslations('dispensary.batch');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ reached: '' as 'yes' | 'no' | '', note: '' });

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('callTitle', { name: recipient.patientName })}
      description={recipient.callNumber ?? tCare('noPhone')}
      submitLabel={tCare('save')}
      isBusy={isBusy}
      blocked={
        !form.reached
          ? t('reached')
          : form.reached === 'yes' && form.note.trim().length < 3 && tCare('tooShort', { min: 3 })
      }
      onSubmit={() =>
        run(
          () =>
            stockApi.recordCall(batchId, {
              patientProfileId: recipient.patientId,
              reached: form.reached === 'yes',
              note: form.note.trim() || undefined,
            }),
          { done: t('callSaved'), then: onDone },
        )
      }
    >
      <ChoiceField
        label={t('reached')}
        value={form.reached}
        onValueChange={(reached) => set({ reached })}
        options={(['yes', 'no'] as const).map((value) => ({ value, label: t(value) }))}
      />
      <TextField
        label={t('callNote')}
        rows={2}
        value={form.note}
        onValueChange={(note) => set({ note })}
        maxLength={500}
      />
    </FormDialog>
  );
}
