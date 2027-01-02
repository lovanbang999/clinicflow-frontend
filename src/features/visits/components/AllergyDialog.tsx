'use client';

import { useTranslations } from 'next-intl';
import { PlusIcon, XIcon } from '@phosphor-icons/react';
import { FormDialog } from '@/components/core/FormDialog';
import { ChoiceField, TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import type { VisitPatient } from '@/types';

export interface AllergyForm {
  answer: 'NONE' | 'KNOWN' | '';
  list: { substance: string; reaction: string; needsConfirming?: boolean }[];
}

const EMPTY_LINE = { substance: '', reaction: '' };

export const allergyFormOf = ({
  allergyStatus,
  allergyList,
}: Partial<VisitPatient>): AllergyForm => ({
  answer: !allergyStatus || allergyStatus === 'UNKNOWN' ? '' : allergyStatus,
  list: allergyList?.length
    ? allergyList.map(({ substance, reaction, needsConfirming }) => ({
        substance,
        reaction: reaction ?? '',
        needsConfirming,
      }))
    : [EMPTY_LINE],
});

export const isAnswered = ({ answer, list }: AllergyForm) =>
  answer === 'NONE' || (answer === 'KNOWN' && list.some(({ substance }) => substance.trim()));

export const saveAllergies = (patientId: string, { answer, list }: AllergyForm) =>
  visitsApi.saveAllergies(patientId, {
    status: answer as 'NONE' | 'KNOWN',
    items:
      answer === 'KNOWN'
        ? list
            .filter(({ substance }) => substance.trim())
            .map(({ substance, reaction }) => ({
              substance: substance.trim(),
              reaction: reaction.trim() || undefined,
            }))
        : [],
  });

/** Yes or no, and to what. Always asked aloud, never guessed. */
export function AllergyFields({
  form,
  onChange,
}: {
  form: AllergyForm;
  onChange: (change: Partial<AllergyForm>) => void;
}) {
  const t = useTranslations('care.allergy');
  const change = (index: number, part: Partial<(typeof form.list)[number]>) =>
    onChange({ list: form.list.map((line, i) => (i === index ? { ...line, ...part } : line)) });

  return (
    <div className="grid gap-4">
      <ChoiceField
        label={t('question')}
        value={form.answer}
        onValueChange={(answer) => onChange({ answer })}
        options={(['NONE', 'KNOWN'] as const).map((value) => ({ value, label: t(value) }))}
      />
      {form.answer === 'KNOWN' && (
        <>
          {form.list.map((line, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-end gap-x-2 gap-y-1.5">
              <TextField
                label={t('substance')}
                value={line.substance}
                onValueChange={(substance) => change(index, { substance })}
                maxLength={120}
              />
              <TextField
                label={t('reaction')}
                value={line.reaction}
                onValueChange={(reaction) => change(index, { reaction })}
                maxLength={200}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t('remove', { name: line.substance })}
                disabled={form.list.length === 1}
                onClick={() => onChange({ list: form.list.filter((_, i) => i !== index) })}
              >
                <Icon icon={XIcon} size={18} />
              </Button>
              {line.needsConfirming && (
                <p className="col-span-full text-sm text-warn">{t('reported')}</p>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="justify-self-start"
            onClick={() => onChange({ list: [...form.list, EMPTY_LINE] })}
          >
            <Icon icon={PlusIcon} size={16} />
            {t('add')}
          </Button>
        </>
      )}
    </div>
  );
}

interface AllergyDialogProps {
  patient: VisitPatient;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSaved: () => void;
}

export function AllergyDialog({ patient, isOpen, onOpenChange, onSaved }: AllergyDialogProps) {
  const t = useTranslations('care');
  const [form, set] = useForm<AllergyForm>(() => allergyFormOf(patient));
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t('allergy.title')}
      description={patient.fullName}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={!isAnswered(form) && t('allergy.chooseFirst')}
      onSubmit={() =>
        run(() => saveAllergies(patient.id, form), {
          done: t('allergy.saved'),
          then: () => {
            onOpenChange(false);
            onSaved();
          },
        })
      }
    >
      <AllergyFields form={form} onChange={set} />
    </FormDialog>
  );
}
