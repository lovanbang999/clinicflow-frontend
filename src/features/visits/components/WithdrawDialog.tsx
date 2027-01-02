'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SelectField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import type { VisitDetail } from '@/types';

const REASONS = ['notAgree', 'later', 'notNeeded'] as const;

interface WithdrawDialogProps {
  order: { id: string; serviceName: string };
  onClose: () => void;
  onDone: (visit: VisitDetail) => void;
}

/** Takes back an order that nobody has started. The reason stays in the record. */
export function WithdrawDialog({ order, onClose, onDone }: WithdrawDialogProps) {
  const t = useTranslations('doctorDesk.withdraw');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [reason, setReason] = useState<(typeof REASONS)[number] | ''>('');

  return (
    <FormDialog
      isOpen
      isDestructive
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { name: order.serviceName })}
      description={t('text')}
      submitLabel={t('submit')}
      isBusy={isBusy}
      blocked={!reason && tCare('required')}
      onSubmit={() =>
        reason &&
        run(() => visitsApi.declineOrder(order.id, t(reason)), { done: t('done'), then: onDone })
      }
    >
      <SelectField
        label={t('reason')}
        value={reason}
        onValueChange={setReason}
        options={REASONS.map((value) => ({ value, label: t(value) }))}
      />
    </FormDialog>
  );
}
