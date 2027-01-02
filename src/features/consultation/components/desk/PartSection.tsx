'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Badge } from '@/components/core/Badge';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import type { VisitDetail } from '@/types';

/** What the other doctors of this visit were asked and what they found. */
export function Opinions({ visit, except }: { visit: VisitDetail; except?: string }) {
  const t = useTranslations('consult.part');
  const doctorName = useDoctorName();
  const others = visit.doctors.filter(
    ({ role, status, doctorId }) =>
      role === 'INVITED' && status !== 'CANCELLED' && doctorId !== except,
  );
  return (
    <ul className="divide-y divide-border">
      {others.map(({ doctorId, doctor, status, referralQuestion, opinion }) => (
        <li key={doctorId} className="grid gap-1 py-3 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{doctorName(doctor.fullName)}</h3>
            <Badge variant={status === 'SIGNED' ? 'done' : 'waiting'}>
              {t(status === 'SIGNED' ? 'signed' : 'waiting')}
            </Badge>
          </div>
          {referralQuestion && <p className="text-sm text-muted-foreground">{referralQuestion}</p>}
          {status === 'SIGNED' && opinion && <p className="whitespace-pre-line">{opinion}</p>}
        </li>
      ))}
    </ul>
  );
}

interface PartFormProps {
  visit: VisitDetail;
  me: string;
  notes: string;
  onNotesChange: (notes: string) => void;
}

/** The invited doctor writes here and nowhere else in the record. */
export function PartForm({ visit, me, notes, onNotesChange }: PartFormProps) {
  const t = useTranslations('consult.part');
  const doctorName = useDoctorName();
  const { run } = useAction();
  const [saved, setSaved] = useState(notes);
  const question = visit.doctors.find(({ doctorId }) => doctorId === me)?.referralQuestion;

  useEffect(() => {
    if (notes === saved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [notes, saved]);

  return (
    <div className="grid gap-4">
      <p>{t('invited', { doctor: doctorName(visit.doctor.fullName), question: question ?? '' })}</p>
      <TextField
        label={t('notes')}
        hint={t('notesHint')}
        rows={7}
        value={notes}
        onValueChange={onNotesChange}
        onBlur={() => {
          if (!notes.trim() || notes === saved) return;
          void run(() => visitsApi.savePart(visit.id, notes.trim()), {
            then: () => setSaved(notes),
          });
        }}
      />
    </div>
  );
}

interface FinishPartDialogProps {
  visit: VisitDetail;
  notes: string;
  onClose: () => void;
  onDone: () => void;
}

export function FinishPartDialog({ visit, notes, onClose, onDone }: FinishPartDialogProps) {
  const t = useTranslations('consult.part');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const doctor = doctorName(visit.doctor.fullName);
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('text', { doctor })}
      submitLabel={t('finish', { doctor })}
      isBusy={isBusy}
      onSubmit={() =>
        run(() => visitsApi.finishPart(visit.id, notes.trim()), { done: t('done'), then: onDone })
      }
    >
      <p className="max-h-60 overflow-y-auto whitespace-pre-line">{notes}</p>
    </FormDialog>
  );
}
