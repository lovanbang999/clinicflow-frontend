'use client';

import { useTranslations } from 'next-intl';
import { CheckField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';

interface AcknowledgeDialogProps {
  alert: { orderId: string; finding: string; serviceName?: string; patientName?: string };
  onClose: () => void;
  onDone: () => void;
}

/** A doctor takes over a dangerous result and says what happens next. */
export function AcknowledgeDialog({ alert, onClose, onDone }: AcknowledgeDialogProps) {
  const t = useTranslations('safety.critical');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ action: '', first: true });

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('dialog')}
      description={
        <>
          {[alert.patientName, alert.serviceName].filter(Boolean).join(', ')}
          <strong className="block text-destructive">{alert.finding}</strong>
        </>
      }
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={form.action.trim().length < 3 && tCare('tooShort', { min: 3 })}
      onSubmit={() =>
        run(
          () =>
            orderWorkApi.acknowledge(alert.orderId, {
              action: form.action.trim(),
              first: form.first,
            }),
          {
            done: t('saved'),
            then: onDone,
          },
        )
      }
    >
      <TextField
        label={t('action')}
        hint={t('actionHint')}
        rows={2}
        value={form.action}
        onValueChange={(action) => set({ action })}
        maxLength={500}
        autoFocus
      />
      <CheckField
        label={t('first')}
        checked={form.first}
        onCheckedChange={(first) => set({ first })}
      />
    </FormDialog>
  );
}
