'use client';

import { useTranslations } from 'next-intl';
import {
  CheckField,
  ChoiceField,
  DateField,
  SelectField,
  TextField,
} from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { Button } from '@/components/core/Button';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { ResultView } from '@/features/visits/components/ResultView';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import type { WorkOrder } from '@/types';
import type { OrderDialogProps } from './StartDialog';

/** A second look before the doctor gets it. */
export function ApproveDialog({
  order,
  onClose,
  onDone,
  onRedo,
}: OrderDialogProps & { onRedo: () => void }) {
  const t = useTranslations('labDesk.approveDialog');
  const tDesk = useTranslations('labDesk');
  const { run, isBusy } = useAction();
  const mustCall = !!order.alert && !order.alert.calledAt && !order.alert.acknowledgedAt;

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { service: order.serviceName })}
      description={[
        order.sampleCode && tDesk('code', { code: order.sampleCode }),
        order.resultBy && t('enteredBy', { name: order.resultBy }),
      ]
        .filter(Boolean)
        .join('. ')}
      submitLabel={t('approve')}
      isBusy={isBusy}
      blocked={mustCall && t('callFirst')}
      extra={
        <Button type="button" variant="secondary" disabled={isBusy} onClick={onRedo}>
          {t('redo')}
        </Button>
      }
      onSubmit={() =>
        run(() => orderWorkApi.approve(order.id), { done: t('approved'), then: onDone })
      }
    >
      <Person patient={order.visit.patientProfile} code={order.visit.patientProfile.patientCode} />
      {order.alert && <Notice tone="danger" title={t('compare')} />}
      <ResultView order={order} />
    </FormDialog>
  );
}

const REDO_REASONS = [
  'HAEMOLYSED',
  'CLOTTED',
  'TOO_LITTLE',
  'MIXED_UP',
  'NO_MATCH',
  'UNCLEAR',
] as const;

interface RedoDialogProps extends Omit<OrderDialogProps, 'order'> {
  order: Pick<WorkOrder, 'id' | 'serviceName' | 'sampleCode'>;
  patientName: string;
}

export function RedoDialog({ order, patientName, onClose, onDone }: RedoDialogProps) {
  const t = useTranslations('labDesk.redoDialog');
  const { run, isBusy } = useAction();
  const hasSample = !!order.sampleCode;
  const reasons = REDO_REASONS.filter((reason) =>
    hasSample ? reason !== 'UNCLEAR' : reason === 'UNCLEAR' || reason === 'NO_MATCH',
  );
  const [form, set] = useForm({
    reason: '' as (typeof REDO_REASONS)[number] | '',
    sample: 'new' as 'new' | 'same',
  });

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { service: order.serviceName })}
      description={patientName}
      submitLabel={t('submit')}
      isBusy={isBusy}
      blocked={!form.reason && t('choose')}
      onSubmit={() =>
        form.reason &&
        run(
          () =>
            orderWorkApi.redo(order.id, {
              reason: t(`reasons.${form.reason as (typeof REDO_REASONS)[number]}`),
              newSample: hasSample && form.sample === 'new',
            }),
          { done: t('done'), then: onDone },
        )
      }
    >
      <SelectField
        label={t('reason')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        options={reasons.map((value) => ({ value, label: t(`reasons.${value}`) }))}
      />
      {hasSample && (
        <ChoiceField
          label={t('sample')}
          value={form.sample}
          onValueChange={(sample) => set({ sample })}
          options={(['new', 'same'] as const).map((value) => ({ value, label: t(value) }))}
        />
      )}
    </FormDialog>
  );
}

/** Told by mouth, and read back. Only then it counts as told. */
export function CallDialog({ order, onClose, onDone }: OrderDialogProps) {
  const t = useTranslations('labDesk.callDialog');
  const tCare = useTranslations('care');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const doctor = doctorName(order.visit.doctor.fullName);
  const [form, set] = useForm({
    to: doctor,
    how: 'PHONE' as 'PHONE' | 'IN_PERSON',
    readBack: false,
  });

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('text', { doctor })}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={form.to.trim().length < 2 ? tCare('required') : !form.readBack && t('readBackFirst')}
      onSubmit={() =>
        run(
          () =>
            orderWorkApi.called(order.id, {
              to: form.to.trim(),
              how: t(form.how),
              readBack: form.readBack,
            }),
          { done: t('saved'), then: onDone },
        )
      }
    >
      <Notice tone="danger" title={order.alert?.finding ?? ''}>
        {[order.visit.patientProfile.fullName, order.serviceName].join(', ')}
      </Notice>
      <TextField
        label={t('to')}
        value={form.to}
        onValueChange={(to) => set({ to })}
        maxLength={100}
      />
      <ChoiceField
        label={t('how')}
        value={form.how}
        onValueChange={(how) => set({ how })}
        options={(['PHONE', 'IN_PERSON'] as const).map((value) => ({ value, label: t(value) }))}
      />
      <CheckField
        label={t('readBack')}
        checked={form.readBack}
        onCheckedChange={(readBack) => set({ readBack })}
      />
    </FormDialog>
  );
}

export function SendOutDialog({ order, onClose, onDone }: OrderDialogProps) {
  const t = useTranslations('labDesk.outDialog');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ place: '', carrier: '', expectedAt: '' });
  const isComplete = form.place.trim().length >= 2 && form.carrier.trim() && form.expectedAt;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { code: order.sampleCode ?? '' })}
      description={t('text')}
      submitLabel={t('send')}
      isBusy={isBusy}
      blocked={!isComplete && tCare('fillAll')}
      onSubmit={() =>
        run(
          () =>
            orderWorkApi.sendOut(order.id, {
              place: form.place.trim(),
              carrier: form.carrier.trim(),
              expectedAt: form.expectedAt,
            }),
          { done: t('sent'), then: onDone },
        )
      }
    >
      <TextField
        label={t('place')}
        value={form.place}
        onValueChange={(place) => set({ place })}
        maxLength={150}
      />
      <TextField
        label={t('carrier')}
        value={form.carrier}
        onValueChange={(carrier) => set({ carrier })}
        maxLength={150}
      />
      <DateField
        label={t('due')}
        min={getClinicDateString()}
        value={form.expectedAt}
        onValueChange={(expectedAt) => set({ expectedAt })}
      />
    </FormDialog>
  );
}
