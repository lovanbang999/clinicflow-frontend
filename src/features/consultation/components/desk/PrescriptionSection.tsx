'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import { visitsApi, type MedicineInput, type RecordGaps } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import type { VisitDetail } from '@/types';
import { toMedicineInput } from '../../utils/medicine';
import { MedicineDialog } from './MedicineDialog';
import { MedicineList, MedicinePicker } from './MedicineList';

interface PrescriptionSectionProps {
  visit: VisitDetail;
  gaps: RecordGaps | null;
  canEdit: boolean;
  onAskAllergies: () => void;
  /** The diagnosis decides for how many days: it has to be saved first. */
  beforeSave: () => Promise<unknown>;
  onSaved: (visit: VisitDetail) => void;
}

const EFFECTS = [
  'RHABDOMYOLYSIS',
  'QT',
  'BLEEDING',
  'LESS_EFFECT',
  'KIDNEY',
  'POTASSIUM',
  'HYPOGLYCEMIA',
] as const;

/** Every change is checked by the backend at once: allergies, interactions, how many days. */
export function PrescriptionSection({
  visit,
  gaps,
  canEdit,
  onAskAllergies,
  beforeSave,
  onSaved,
}: PrescriptionSectionProps) {
  const t = useTranslations('consult');
  const { run, isBusy } = useAction();
  const prescription = visit.medicalRecord?.prescription ?? null;
  const items = prescription?.items.map(toMedicineInput) ?? [];
  const [editing, setEditing] = useState<{ index: number; start: MedicineInput } | null>(null);
  const [notes, setNotes] = useState(prescription?.notes ?? '');
  const [accompaniedBy, setAccompaniedBy] = useState(prescription?.accompaniedBy ?? '');

  const save = async (next: MedicineInput[]) => {
    await beforeSave();
    const saved = await visitsApi.savePrescription(visit.id, {
      items: next,
      notes: notes.trim() || undefined,
      accompaniedBy: accompaniedBy.trim() || undefined,
    });
    onSaved(saved);
  };
  const saveTexts = () => {
    const isChanged =
      notes.trim() !== (prescription?.notes ?? '') ||
      accompaniedBy.trim() !== (prescription?.accompaniedBy ?? '');
    if (items.length && isChanged) void run(() => save(items));
  };
  const needsAccompanied =
    !!prescription?.accompaniedBy || !!gaps?.required.includes('accompaniedBy');

  return (
    <div className="grid gap-4">
      {canEdit && visit.patientProfile.allergyStatus === 'UNKNOWN' && (
        <Notice
          tone="warn"
          title={t('medicine.allergyFirst')}
          action={
            <Button size="sm" variant="secondary" onClick={onAskAllergies}>
              {t('medicine.askNow')}
            </Button>
          }
        />
      )}
      {canEdit && (
        <MedicinePicker
          onPick={(picked) => {
            const index = items.findIndex(
              ({ medicineName }) => medicineName === picked.medicineName,
            );
            setEditing(
              index < 0 ? { index: items.length, start: picked } : { index, start: items[index] },
            );
          }}
        />
      )}
      {gaps?.interactions.map(({ one, other, effect, level }) => (
        <Notice
          key={`${one}-${other}`}
          tone={level === 'BLOCK' ? 'danger' : 'warn'}
          title={t('medicine.interaction', {
            one,
            other,
            effect: t(`effects.${EFFECTS.find((known) => known === effect) ?? 'OTHER'}`),
          })}
        />
      ))}
      {items.length ? (
        <MedicineList
          items={items}
          {...(canEdit && {
            onEdit: (index: number) => setEditing({ index, start: items[index] }),
            onRemove: (index: number) =>
              void run(() => save(items.filter((_, i) => i !== index)), {
                done: t('medicine.removed', { name: items[index].medicineName }),
              }),
          })}
        />
      ) : (
        <p className="text-muted-foreground">{t('medicine.none')}</p>
      )}
      {items.length > 0 && (needsAccompanied || canEdit || notes) && (
        <div className="grid gap-4">
          {needsAccompanied && (
            <TextField
              label={t('medicine.accompaniedBy')}
              hint={t('medicine.accompaniedByHint')}
              value={accompaniedBy}
              onValueChange={setAccompaniedBy}
              onBlur={saveTexts}
              disabled={!canEdit || isBusy}
              maxLength={100}
            />
          )}
          <TextField
            label={t('medicine.notes')}
            value={notes}
            onValueChange={setNotes}
            onBlur={saveTexts}
            disabled={!canEdit}
            maxLength={500}
          />
        </div>
      )}
      {editing && (
        <MedicineDialog
          start={editing.start}
          onClose={() => setEditing(null)}
          onSave={(item) =>
            save(
              editing.index < items.length
                ? items.map((old, i) => (i === editing.index ? item : old))
                : [...items, item],
            )
          }
          onDone={() => setEditing(null)}
        />
      )}
    </div>
  );
}
