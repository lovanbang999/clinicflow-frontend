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
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, usePatientLine } from '@/components/clinic/Person';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useNow } from '@/hooks/useNow';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { ageOf } from '@/lib/utils/patient.utils';
import type { OrderService, ProcedureRecord, VisitPatient } from '@/types';

export const CONSENT_BY = ['PATIENT', 'GUARDIAN', 'LEAD'] as const;
type ConsentBy = (typeof CONSENT_BY)[number];
const ADULT_AGE = 18;

/** An order as the procedure room or the consultation knows it. */
export interface ProcedureOrder {
  id: string;
  serviceName: string;
  orderNote?: string | null;
  service: OrderService | null;
  procedure?: ProcedureRecord | null;
}

interface DialogProps {
  order: ProcedureOrder;
  patient: VisitPatient;
  onClose: () => void;
  onDone: () => void;
}

/** Who it is, who agreed, what was used and what was done. */
export function ProcedureDialog({ order, patient, onClose, onDone }: DialogProps) {
  const t = useTranslations('procedures');
  const tCare = useTranslations('care');
  const line = usePatientLine();
  const { run, isBusy } = useAction();
  const age = ageOf(patient.dateOfBirth);
  const isMinor = !!age && (age.unit !== 'years' || age.count < ADULT_AGE);
  const needsConsent = !!order.service?.invasive;
  const needsMedicine = !!order.service?.usesMedicine;
  const suggested = order.service?.observeMinutes ?? 0;
  const [form, set] = useForm({
    isIdentified: false,
    consent: '' as ConsentBy | '',
    consentName: '',
    medicine: '',
    dose: '',
    lot: '',
    expiry: '',
    supplies: '',
    note: '',
    minutes: String(suggested),
  });
  const minutes = form.minutes.trim() ? Number(form.minutes) : NaN;
  const consentName =
    form.consentName.trim() || (form.consent === 'PATIENT' ? patient.fullName : '');

  const blocked = () => {
    if (!form.isIdentified) return tCare('identityFirst');
    if (needsConsent && (!form.consent || !consentName)) return t('consent.needed');
    if (
      needsMedicine &&
      ![form.medicine, form.dose, form.lot, form.expiry].every((text) => text.trim())
    ) {
      return t('medicine.needed');
    }
    if (form.note.trim().length < 5) return `${t('what')}: ${tCare('tooShort', { min: 5 })}`;
    return !(minutes >= 0 && minutes <= 240) && t('observeRange');
  };

  const save = () =>
    orderWorkApi.doProcedure(order.id, {
      identityChecked: form.isIdentified,
      ...(needsConsent && { consentBy: consentName, consentRelation: form.consent }),
      note: form.note.trim(),
      observeMinutes: minutes,
      medicines: [
        ...(needsMedicine
          ? [
              {
                name: form.medicine.trim(),
                dose: form.dose.trim(),
                lot: form.lot.trim(),
                expiry: form.expiry,
              },
            ]
          : []),
        ...(form.supplies.trim() ? [{ name: form.supplies.trim() }] : []),
      ],
    });

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={order.serviceName}
      description={
        <>
          <strong className="text-foreground">{patient.fullName}</strong>, {line(patient)}
        </>
      }
      submitLabel={t(minutes > 0 ? 'finishObserve' : 'finish')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() => run(save, { done: t('saved', { name: order.serviceName }), then: onDone })}
    >
      {order.orderNote && <Notice title={t('request')}>{order.orderNote}</Notice>}
      {needsMedicine && (
        <div>
          <AllergyBadge allergies={allergiesOf(patient)} />
        </div>
      )}
      <CheckField
        label={tCare('identity')}
        checked={form.isIdentified}
        onCheckedChange={(isIdentified) => set({ isIdentified })}
      />
      {needsConsent && (
        <fieldset className="grid gap-3 rounded-2xl bg-muted p-4 [--field:var(--card)]">
          <legend className="float-left font-semibold">{t('consent.title')}</legend>
          <p className="clear-both text-sm text-muted-foreground">{t('consent.text')}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t('consent.who')}
              value={form.consent}
              onValueChange={(consent) => set({ consent, consentName: '' })}
              hint={form.consent === 'LEAD' && t('consent.leadHint')}
              options={CONSENT_BY.filter((value) => value !== 'PATIENT' || !isMinor).map(
                (value) => ({
                  value,
                  label: t(`consent.${value}`),
                }),
              )}
            />
            {form.consent && form.consent !== 'PATIENT' && (
              <TextField
                label={t('consent.name')}
                value={form.consentName}
                onValueChange={(next) => set({ consentName: next })}
                maxLength={120}
              />
            )}
          </div>
        </fieldset>
      )}
      {needsMedicine && (
        <fieldset className="grid gap-3 rounded-2xl bg-muted p-4 [--field:var(--card)]">
          <legend className="float-left font-semibold">{t('medicine.title')}</legend>
          <div className="clear-both grid gap-4 sm:grid-cols-2">
            <TextField
              label={t('medicine.name')}
              value={form.medicine}
              onValueChange={(medicine) => set({ medicine })}
              maxLength={200}
            />
            <TextField
              label={t('medicine.dose')}
              value={form.dose}
              onValueChange={(dose) => set({ dose })}
              maxLength={100}
            />
            <TextField
              label={t('medicine.lot')}
              value={form.lot}
              onValueChange={(lot) => set({ lot })}
              maxLength={50}
            />
            <DateField
              label={t('medicine.expiry')}
              min={getClinicDateString()}
              value={form.expiry}
              onValueChange={(expiry) => set({ expiry })}
            />
          </div>
        </fieldset>
      )}
      <TextField
        label={t('supplies')}
        value={form.supplies}
        onValueChange={(supplies) => set({ supplies })}
        maxLength={200}
      />
      <TextField
        label={t('what')}
        rows={2}
        value={form.note}
        onValueChange={(note) => set({ note })}
      />
      <TextField
        label={t('observe')}
        unit={t('minutes')}
        inputMode="numeric"
        maxLength={3}
        value={form.minutes}
        onValueChange={(text) => set({ minutes: text.replace(/\D/g, '') })}
        className="sm:max-w-56"
      />
    </FormDialog>
  );
}

/** `reaction` is what happened, or nothing when the patient is well. */
export function EndObservationDialog({
  order,
  patient,
  onClose,
  onDone,
}: Omit<DialogProps, 'onDone'> & { onDone: (reaction?: string) => void }) {
  const t = useTranslations('procedures.ending');
  const tCare = useTranslations('care');
  const tList = useTranslations('procedures');
  const now = useNow();
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ state: '' as 'ok' | 'bad' | '', reaction: '', early: '' });
  const until = order.procedure?.observeUntil;
  const left = until ? Math.ceil((new Date(until).getTime() - now) / 60_000) : 0;
  const isEarly = left > 0;
  const reaction = form.state === 'bad' ? form.reaction.trim() : undefined;

  const blocked = () => {
    if (!form.state) return t('choose');
    if (form.state === 'bad')
      return form.reaction.trim().length < 5 && tCare('tooShort', { min: 5 });
    return isEarly && form.early.trim().length < 3 && tCare('tooShort', { min: 3 });
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={tList('end')}
      description={`${patient.fullName}, ${order.serviceName}. ${isEarly ? tList('left', { minutes: left }) : tList('enough')}`}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          () =>
            orderWorkApi.endObservation(order.id, {
              reaction,
              earlyReason: isEarly ? form.early.trim() || undefined : undefined,
            }),
          { done: t(reaction ? 'told' : 'saved'), then: () => onDone(reaction) },
        )
      }
    >
      <ChoiceField
        label={t('question')}
        value={form.state}
        onValueChange={(state) => set({ state })}
        options={(['ok', 'bad'] as const).map((value) => ({ value, label: t(value) }))}
      />
      {form.state === 'bad' && (
        <TextField
          label={t('what')}
          rows={2}
          value={form.reaction}
          onValueChange={(next) => set({ reaction: next })}
          maxLength={500}
        />
      )}
      {isEarly && form.state !== '' && (
        <TextField
          label={t('early')}
          value={form.early}
          onValueChange={(early) => set({ early })}
          maxLength={500}
        />
      )}
    </FormDialog>
  );
}
