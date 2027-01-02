'use client';

import { useTranslations } from 'next-intl';
import { CheckField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import type { WorkOrder } from '@/types';

export interface OrderDialogProps {
  order: WorkOrder;
  onClose: () => void;
  onDone: () => void;
}

/** Whoever lies on the table is the person on the order. Then the work begins. */
export function StartDialog({
  order,
  onClose,
  onSampled,
  onDone,
}: OrderDialogProps & { onSampled: (code: string) => void }) {
  const t = useTranslations('labDesk.startDialog');
  const tDesk = useTranslations('labDesk');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ identity: false, fasting: false, notPregnant: false });
  const { service, visit, serviceName } = order;
  const needsSample = !!service?.needsSample;
  const fastingHours = service?.fastingHours ?? 0;
  const couldBePregnant = !!service?.radiation && visit.patientProfile.gender === 'FEMALE';
  const isPregnant = couldBePregnant && !!visit.pregnant;

  const blocked = () => {
    if (isPregnant && !order.radiationReason) return t('pregnantNoReason');
    if (!form.identity) return tCare('identityFirst');
    if (couldBePregnant && !isPregnant && !form.notPregnant) return t('pregnancyFirst');
    return fastingHours > 0 && !form.fasting && t('fastingFirst');
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t(needsSample ? 'sampleTitle' : 'startTitle', { service: serviceName })}
      submitLabel={tDesk(needsSample ? 'sample' : 'start')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        needsSample
          ? run(() => orderWorkApi.takeSample(order.id), {
              then: ({ sampleCode }) => onSampled(sampleCode),
            })
          : run(() => orderWorkApi.start(order.id), { done: t('started'), then: onDone })
      }
    >
      <Person patient={visit.patientProfile} code={visit.patientProfile.patientCode} />
      {order.orderNote && (
        <p className="rounded-xl bg-muted px-4 py-3">{t('note', { note: order.orderNote })}</p>
      )}
      {isPregnant && (
        <Notice
          tone="danger"
          title={
            order.radiationReason
              ? t('pregnant', { reason: order.radiationReason })
              : t('pregnantNoReason')
          }
        />
      )}
      <CheckField
        label={t('identity')}
        checked={form.identity}
        onCheckedChange={(identity) => set({ identity })}
      />
      {couldBePregnant && !isPregnant && (
        <CheckField
          label={t('notPregnant')}
          checked={form.notPregnant}
          onCheckedChange={(notPregnant) => set({ notPregnant })}
        />
      )}
      {fastingHours > 0 && (
        <CheckField
          label={t('fasting', { hours: fastingHours })}
          checked={form.fasting}
          onCheckedChange={(fasting) => set({ fasting })}
        />
      )}
    </FormDialog>
  );
}
