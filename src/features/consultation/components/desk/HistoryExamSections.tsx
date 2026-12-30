'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/clinic/fields';
import { ORGANS, type Organ } from '@/features/visits/api/visits';
import type { DraftField, RecordDraft } from '../../hooks/useRecordDraft';

interface DraftSectionProps {
  draft: RecordDraft;
  canEdit: boolean;
}

type TextName = Extract<
  DraftField,
  | 'chiefComplaint'
  | 'illnessHistory'
  | 'medicalHistory'
  | 'familyHistory'
  | 'clinicalFindings'
  | 'preliminaryDiagnosis'
  | 'doctorNotes'
>;

function DraftText({
  name,
  rows,
  hint,
  draft,
  canEdit,
}: DraftSectionProps & { name: TextName; rows?: number; hint?: string }) {
  const t = useTranslations('consult.fields');
  return (
    <div data-jump={name} className="scroll-mt-16">
      <TextField
        label={t(name)}
        hint={hint}
        rows={rows}
        value={draft.form[name] ?? ''}
        onValueChange={(text) => draft.set({ [name]: text })}
        disabled={!canEdit}
      />
    </div>
  );
}

export function HistoryFields(props: DraftSectionProps) {
  const t = useTranslations('consult.hints');
  return (
    <div className="grid gap-4">
      <DraftText name="chiefComplaint" {...props} />
      <DraftText name="illnessHistory" rows={3} hint={t('illnessHistory')} {...props} />
      <div className="grid gap-4 md:grid-cols-2">
        <DraftText name="medicalHistory" rows={2} {...props} />
        <DraftText name="familyHistory" rows={2} {...props} />
      </div>
    </div>
  );
}

export function ExamFields(props: DraftSectionProps) {
  const { draft, canEdit } = props;
  const t = useTranslations('consult');
  const [opened, setOpened] = useState<Organ[]>([]);
  const organs = draft.form.organExam ?? {};
  const shown = ORGANS.filter((organ) => organs[organ] || opened.includes(organ));
  const hidden = ORGANS.filter((organ) => !shown.includes(organ));

  return (
    <div className="grid gap-4">
      <DraftText name="clinicalFindings" rows={3} hint={t('hints.clinicalFindings')} {...props} />
      {shown.map((organ) => (
        <TextField
          key={organ}
          label={t(`organs.${organ}`)}
          rows={2}
          value={organs[organ] ?? ''}
          onValueChange={(text) => draft.set({ organExam: { ...organs, [organ]: text } })}
          disabled={!canEdit}
          autoFocus={opened.at(-1) === organ}
        />
      ))}
      {canEdit && hidden.length > 0 && (
        <div role="group" aria-label={t('addOrgan')} className="grid gap-2">
          <p className="text-sm font-medium">{t('addOrgan')}</p>
          <div className="flex flex-wrap gap-1.5">
            {hidden.map((organ) => (
              <button
                key={organ}
                type="button"
                onClick={() => setOpened([...opened, organ])}
                className="focus-ring h-9 rounded-full bg-fill px-3.5 text-sm font-medium hover:bg-fill-strong"
              >
                {t(`organs.${organ}`)}
              </button>
            ))}
          </div>
        </div>
      )}
      <DraftText name="preliminaryDiagnosis" {...props} />
      <DraftText name="doctorNotes" rows={2} hint={t('hints.doctorNotes')} {...props} />
    </div>
  );
}
