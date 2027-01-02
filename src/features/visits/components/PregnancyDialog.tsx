'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { ChoiceField } from '@/components/core/fields';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';

interface PregnancyDialogProps {
  visitId: string;
  patientName: string;
  onClose: () => void;
  /** Goes on with what needed the answer. */
  onAnswered: (isPregnant: boolean) => void;
}

/** Asked once per visit, before anything with X-rays. */
export function PregnancyDialog({
  visitId,
  patientName,
  onClose,
  onAnswered,
}: PregnancyDialogProps) {
  const t = useTranslations('care');
  const [answer, setAnswer] = useState<'NO' | 'YES' | ''>('');
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('pregnancy.title')}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={!answer && t('allergy.chooseFirst')}
      onSubmit={() =>
        run(() => visitsApi.setPriority(visitId, { pregnant: answer === 'YES' }), {
          then: () => onAnswered(answer === 'YES'),
        })
      }
    >
      <ChoiceField
        label={t('pregnancy.question', { name: patientName })}
        value={answer}
        onValueChange={setAnswer}
        options={(['NO', 'YES'] as const).map((value) => ({
          value,
          label: t(`pregnancy.${value}`),
        }))}
      />
    </FormDialog>
  );
}
