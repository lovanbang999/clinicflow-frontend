'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, DateField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import {
  TRANSFER_REASONS,
  TRANSPORTS,
  VISIT_OUTCOMES,
  type TransferReason,
  type VisitOutcome,
} from '@/features/visits/api/visits';
import { useForm } from '@/hooks/useForm';
import { addClinicDays, getClinicDateString } from '@/lib/utils/clinic-date';
import type { RecordDraft } from '../../hooks/useRecordDraft';

const DAYS = ['3', '7', '14', '30'] as const;
const RETENTIONS = ['ORDINARY', 'ACCIDENT', 'DEATH'] as const;

interface ConclusionSectionProps {
  draft: RecordDraft;
  canEdit: boolean;
  onTransfer: () => void;
}

export function ConclusionSection({
  draft: { form, set },
  canEdit,
  onTransfer,
}: ConclusionSectionProps) {
  const t = useTranslations('consult');
  const today = getClinicDateString();
  const followUp = form.followUpDate?.slice(0, 10) ?? '';
  const [isOther, setIsOther] = useState(false);
  const inDays = DAYS.find((days) => addClinicDays(today, Number(days)) === followUp);
  const choice = !followUp && !isOther ? 'none' : isOther || !inDays ? 'other' : inDays;

  return (
    <div className="grid gap-4">
      <TextField
        label={t('fields.treatmentPlan')}
        hint={t('hints.treatmentPlan')}
        rows={2}
        value={form.treatmentPlan ?? ''}
        onValueChange={(treatmentPlan) => set({ treatmentPlan })}
        disabled={!canEdit}
      />
      <TextField
        label={t('fields.advice')}
        rows={2}
        value={form.advice ?? ''}
        onValueChange={(advice) => set({ advice })}
        disabled={!canEdit}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div data-jump="outcome">
          <SelectField
            label={t('fields.outcome')}
            value={(form.outcome ?? '') as VisitOutcome | ''}
            onValueChange={(outcome) => set({ outcome })}
            options={VISIT_OUTCOMES.map((value) => ({ value, label: t(`outcomes.${value}`) }))}
            disabled={!canEdit}
          />
        </div>
        <SelectField
          label={t('fields.followUpDate')}
          value={choice}
          onValueChange={(next) => {
            setIsOther(next === 'other');
            if (next === 'none') set({ followUpDate: null });
            else if (next !== 'other') set({ followUpDate: addClinicDays(today, Number(next)) });
          }}
          options={[
            { value: 'none', label: t('followUp.none') },
            ...DAYS.map((days) => ({
              value: days,
              label: t('followUp.days', { count: Number(days) }),
            })),
            { value: 'other', label: t('followUp.other') },
          ]}
          disabled={!canEdit}
        />
        {choice === 'other' && (
          <DateField
            label={t('followUp.date')}
            min={today}
            value={followUp}
            onValueChange={(date) => {
              // Without it the box would go away while the day is half written
              setIsOther(true);
              set({ followUpDate: date || null });
            }}
            disabled={!canEdit}
          />
        )}
        {choice !== 'none' && (
          <TextField
            label={t('fields.followUpNote')}
            value={form.followUpNote ?? ''}
            onValueChange={(followUpNote) => set({ followUpNote })}
            maxLength={500}
            disabled={!canEdit}
          />
        )}
        <SelectField
          label={t('fields.retention')}
          value={form.retention}
          onValueChange={(retention) => set({ retention })}
          options={RETENTIONS.map((value) => ({ value, label: t(`retention.${value}`) }))}
          disabled={!canEdit}
        />
      </div>
      <div data-jump="transfer">
        {form.transferTo ? (
          <Notice
            title={t('transfer.done', { place: form.transferTo })}
            action={
              canEdit && (
                <span className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => set({ transferTo: '', transferReason: null })}
                  >
                    {t('transfer.remove')}
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={onTransfer}>
                    {t('transfer.edit')}
                  </Button>
                </span>
              )
            }
          >
            {TRANSFER_REASONS.filter((reason) => reason === form.transferReason).map((reason) =>
              t(`transfer.reasons.${reason}`),
            )}
          </Notice>
        ) : (
          canEdit &&
          (form.outcome === 'WORSE_TRANSFERRED' ? (
            <Notice
              tone="warn"
              title={t('transfer.needed')}
              action={
                <Button type="button" size="sm" variant="secondary" onClick={onTransfer}>
                  {t('transfer.make')}
                </Button>
              }
            />
          ) : (
            <Button type="button" size="sm" variant="secondary" onClick={onTransfer}>
              {t('transfer.make')}
            </Button>
          ))
        )}
      </div>
    </div>
  );
}

/** The letter that goes with the patient to another hospital. */
export function TransferDialog({
  draft: { form: record, set: save },
  onClose,
}: {
  draft: RecordDraft;
  onClose: () => void;
}) {
  const t = useTranslations('consult.transfer');
  const tField = useTranslations('consult.fields');
  const tCare = useTranslations('care');
  const old = record.transferLetter;
  const [form, set] = useForm({
    to: record.transferTo ?? '',
    reason: (record.transferReason ?? '') as TransferReason | '',
    hasCommitted: record.transferReason === 'PATIENT_REQUEST',
    isEmergency: old?.emergency ?? false,
    condition: old?.condition ?? '',
    treatment: old?.treatment ?? '',
    plan: old?.plan ?? '',
    transport: (old?.transport ?? '') as (typeof TRANSPORTS)[number] | '',
    companion: old?.companion ?? '',
    contact: old?.contact ?? '',
  });

  const blocked = () => {
    if (
      !form.to.trim() ||
      !form.reason ||
      !form.condition.trim() ||
      !form.treatment.trim() ||
      !form.transport
    ) {
      return tCare('fillAll');
    }
    if (form.reason === 'PATIENT_REQUEST' && !form.hasCommitted) return t('commitment');
    return form.isEmergency && form.transport === 'ON_OWN' && t('ownWithEmergency');
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      submitLabel={tCare('save')}
      blocked={blocked()}
      onSubmit={() => {
        if (!form.reason) return;
        save({
          transferTo: form.to.trim(),
          transferReason: form.reason,
          outcome: 'WORSE_TRANSFERRED',
          transferLetter: {
            condition: form.condition.trim(),
            treatment: form.treatment.trim(),
            plan: form.plan.trim() || undefined,
            transport: form.transport,
            emergency: form.isEmergency,
            companion: form.companion.trim() || undefined,
            contact: form.contact.trim() || undefined,
          },
        });
        onClose();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={tField('transferTo')}
          value={form.to}
          onValueChange={(to) => set({ to })}
          maxLength={150}
        />
        <SelectField
          label={tField('transferReason')}
          value={form.reason}
          onValueChange={(reason) => set({ reason })}
          options={TRANSFER_REASONS.map((value) => ({ value, label: t(`reasons.${value}`) }))}
        />
      </div>
      {form.reason === 'PATIENT_REQUEST' && (
        <CheckField
          label={t('commitment')}
          checked={form.hasCommitted}
          onCheckedChange={(hasCommitted) => set({ hasCommitted })}
        />
      )}
      <CheckField
        label={t('emergency')}
        checked={form.isEmergency}
        onCheckedChange={(isEmergency) => set({ isEmergency })}
      />
      <TextField
        label={t('condition')}
        rows={2}
        value={form.condition}
        onValueChange={(condition) => set({ condition })}
      />
      <TextField
        label={t('treatment')}
        rows={2}
        value={form.treatment}
        onValueChange={(treatment) => set({ treatment })}
      />
      <TextField
        label={t('plan')}
        rows={2}
        value={form.plan}
        onValueChange={(plan) => set({ plan })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('transport')}
          value={form.transport}
          onValueChange={(transport) => set({ transport })}
          options={TRANSPORTS.map((value) => ({ value, label: t(`transports.${value}`) }))}
        />
        <TextField
          label={t('companion')}
          value={form.companion}
          onValueChange={(companion) => set({ companion })}
          maxLength={150}
        />
        <TextField
          label={t('contact')}
          value={form.contact}
          onValueChange={(contact) => set({ contact })}
          maxLength={150}
        />
      </div>
    </FormDialog>
  );
}
