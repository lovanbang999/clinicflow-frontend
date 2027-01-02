'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, usePatientLine } from '@/components/clinic/Person';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { boardsApi, type UsableBatch } from '@/features/visits/api/boards';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import type { PharmacyVisit } from '@/types';
import { pickFor } from '../utils/pick';

interface DispenseDialogProps {
  visit: PharmacyVisit;
  onClose: () => void;
  onDone: () => void;
}

/** One prescription: which boxes to take, and who receives it. */
export function DispenseDialog({ visit, onClose, onDone }: DispenseDialogProps) {
  const t = useTranslations('dispensary.dialog');
  const format = useFormat();
  const line = usePatientLine();
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [isChecked, setIsChecked] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const { prescription, patientProfile: patient } = visit;
  const ids = [...new Set(prescription.items.flatMap(({ medicineId }) => medicineId ?? []))];
  const batches = useApiData<UsableBatch[]>(
    async () => (ids.length ? boardsApi.batches(ids) : []),
    [],
    [ids.join()],
  );

  const picks = pickFor(prescription.items, batches.data);
  const short = picks.filter(({ isShort }) => isShort).map(({ item }) => item.medicineName);
  const question = visit.medicineQuestions[0];

  const blocked = () => {
    if (batches.isLoading) return '...';
    if (question) return t('asked', { question: question.question });
    if (short.length) return t('short', { list: short.join(', ') });
    if (!visit.isPaid) return t('unpaid');
    return !isChecked && t('identityFirst');
  };
  const step = (status: 'READY' | 'DISPENSED' | 'ELSEWHERE', done: string) =>
    run(() => visitsApi.medicineStep(visit.id, { status, identityChecked: isChecked }), {
      done,
      then: onDone,
    });

  if (isAsking) {
    return (
      <AskDialog visit={visit} short={short} onClose={() => setIsAsking(false)} onDone={onDone} />
    );
  }

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { name: patient.fullName })}
      description={[
        line(patient),
        t('by', { doctor: doctorName(visit.doctor.fullName) }),
        prescription.code && t('code', { code: prescription.code }),
      ]
        .filter(Boolean)
        .join('. ')}
      submitLabel={t('give')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() => step('DISPENSED', t('given'))}
    >
      <div>
        <AllergyBadge allergies={allergiesOf(patient)} />
      </div>
      {prescription.replaceReason && (
        <Notice tone="warn" title={t('replaces', { reason: prescription.replaceReason })} />
      )}
      <DataState {...batches} onRetry={batches.refetch}>
        {() => (
          <ul className="divide-y divide-border">
            {picks.map(({ item, from, inStock, isShort }) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{item.medicineName}</p>
                  <p className="text-sm text-muted-foreground">
                    {[
                      item.dosage,
                      item.frequency,
                      item.durationDays && t('days', { count: item.durationDays }),
                      item.instructions,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  {from.map(({ batch, quantity }) => (
                    <p key={batch.id} className="text-sm">
                      {t('take', {
                        quantity,
                        unit: item.unit,
                        lot: batch.lot,
                        expiry: batch.expiry ? format.date(batch.expiry) : t('noExpiry'),
                      })}
                    </p>
                  ))}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold whitespace-nowrap">
                    {item.quantity} {item.unit}
                  </p>
                  <p
                    className={
                      isShort ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'
                    }
                  >
                    {item.medicineId ? t('inStock', { count: inStock }) : t('notStocked')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DataState>
      {prescription.notes && <p className="rounded-xl bg-muted px-4 py-3">{prescription.notes}</p>}
      {!visit.isPaid && !short.length && <Notice tone="warn" title={t('unpaid')} />}
      {visit.isPaid && !short.length && !question && (
        <CheckField label={t('identity')} checked={isChecked} onCheckedChange={setIsChecked} />
      )}
      <div className="flex flex-wrap gap-2">
        {!question && (
          <Button type="button" size="sm" variant="secondary" onClick={() => setIsAsking(true)}>
            {t('ask')}
          </Button>
        )}
        {prescription.dispenseStatus === 'WAITING' && !short.length && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isBusy}
            onClick={() => step('READY', t('readyDone'))}
          >
            {t('ready')}
          </Button>
        )}
        {!visit.isPaid && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isBusy}
            onClick={() => step('ELSEWHERE', t('elsewhereDone'))}
          >
            {t('elsewhere')}
          </Button>
        )}
      </div>
    </FormDialog>
  );
}

function AskDialog({ visit, short, onClose, onDone }: DispenseDialogProps & { short: string[] }) {
  const t = useTranslations('dispensary.ask');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const names = [...new Set(visit.prescription.items.map(({ medicineName }) => medicineName))];
  const [form, set] = useForm({
    medicineName: short[0] ?? (names.length === 1 ? names[0] : ''),
    question: short[0] ? t('suggest', { name: short[0] }) : '',
  });

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={visit.patientProfile.fullName}
      submitLabel={t('send')}
      isBusy={isBusy}
      blocked={
        !form.medicineName
          ? t('medicine')
          : form.question.trim().length < 5 && tCare('tooShort', { min: 5 })
      }
      onSubmit={() =>
        run(
          () =>
            visitsApi.askAboutMedicine(visit.id, {
              medicineName: form.medicineName,
              question: form.question.trim(),
            }),
          { done: t('sent'), then: onDone },
        )
      }
    >
      <SelectField
        label={t('medicine')}
        value={form.medicineName}
        onValueChange={(medicineName) => set({ medicineName })}
        options={names.map((name) => ({ value: name, label: name }))}
      />
      <TextField
        label={t('question')}
        rows={2}
        value={form.question}
        onValueChange={(question) => set({ question })}
        maxLength={500}
      />
    </FormDialog>
  );
}
