'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LockSimpleIcon } from '@phosphor-icons/react';
import { FormDialog } from '@/components/core/FormDialog';
import { SelectField, TextField } from '@/components/core/fields';
import { BirthDateInput } from '@/components/core/BirthDateInput';
import { Icon } from '@/components/core/Icon';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import type { Gender } from '@/types';
import { meApi } from '../api/me';
import { RELATIONS, type FamilyMember, type Relation } from '../api/types';
import { useWho } from '../hooks/useWho';
import { isPhone, plainPhone, shortName } from '../utils/person';

const ALL = 'all';

/** "Everybody, Me, Ngoc Anh": whose papers to show. Nothing without relatives. */
export function WhoFilter({ people }: { people: readonly FamilyMember[] }) {
  const t = useTranslations('portal.who');
  const { who, pick } = useWho(people);
  if (people.length < 2) return null;
  return (
    <SegmentedControl
      label={t('label')}
      value={who ?? ALL}
      onValueChange={(next) => pick(next === ALL ? null : next)}
      options={[
        { value: ALL, label: t('all') },
        ...people.map(({ id, isSelf, fullName }) => ({
          value: id,
          label: isSelf ? t('me') : shortName(fullName),
        })),
      ]}
    />
  );
}

/** What to do for a relative whose record is still closed. */
export function ClosedNote({ people }: { people: readonly FamilyMember[] }) {
  const t = useTranslations('portal.closed');
  const { who } = useWho(people);
  const closed = people.filter(({ canOpen, id }) => !canOpen && (!who || who === id));
  if (!closed.length) return null;
  return (
    <div className="flex gap-3 rounded-2xl bg-muted px-4 py-3.5 text-muted-ink">
      <Icon icon={LockSimpleIcon} active className="mt-0.5" />
      <div>
        <p className="font-semibold text-foreground">
          {t('title', { names: closed.map(({ fullName }) => fullName).join(', ') })}
        </p>
        <p className="text-sm">{t('text')}</p>
      </div>
    </div>
  );
}

interface PersonDialogProps {
  onClose: () => void;
  onAdded: (people: FamilyMember[]) => void;
}

/** A relative to book for. Their record opens after a check at the front desk. */
export function PersonDialog({ onClose, onAdded }: PersonDialogProps) {
  const t = useTranslations('portal.person');
  const tDomain = useTranslations('domain');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({
    fullName: '',
    dateOfBirth: '',
    gender: '' as Gender | '',
    relation: '' as Relation | '',
    phone: '',
  });
  const [isChecked, setIsChecked] = useState(false);
  const { fullName, dateOfBirth, gender, relation, phone } = form;
  const problem = {
    fullName: fullName.trim().length < 2 && t('nameNeeded'),
    relation: !relation && t('relationNeeded'),
    phone: !!phone && !isPhone(phone) && t('phoneWrong'),
  };
  const shown = (text: string | false) => isChecked && text;

  const save = () => {
    setIsChecked(true);
    if (Object.values(problem).some(Boolean) || !dateOfBirth || !gender || !relation) return;
    void run(
      () =>
        meApi.addPerson({
          fullName: fullName.trim(),
          dateOfBirth,
          gender,
          relation,
          phone: phone && plainPhone(phone),
        }),
      {
        done: t('added'),
        then: (people) => {
          onAdded(people);
          onClose();
        },
      },
    );
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('title')}
      description={t('text')}
      submitLabel={t('save')}
      onSubmit={save}
      isBusy={isBusy}
    >
      <TextField
        label={t('fullName')}
        value={fullName}
        onValueChange={(next) => set({ fullName: next })}
        error={shown(problem.fullName)}
        maxLength={100}
        autoFocus
      />
      <div>
        <BirthDateInput
          label={t('dateOfBirth')}
          value={dateOfBirth}
          onValueChange={(next) => set({ dateOfBirth: next })}
        />
        {isChecked && !dateOfBirth && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {t('birthNeeded')}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t('gender')}
          value={gender}
          onValueChange={(next) => set({ gender: next })}
          options={(['FEMALE', 'MALE', 'OTHER'] as const).map((value) => ({
            value,
            label: tDomain(`gender.${value}`),
          }))}
          placeholder={t('choose')}
          error={isChecked && !gender && t('genderNeeded')}
        />
        <SelectField
          label={t('relation')}
          value={relation}
          onValueChange={(next) => set({ relation: next })}
          options={RELATIONS.map((value) => ({ value, label: tDomain(`relation.${value}`) }))}
          placeholder={t('choose')}
          error={shown(problem.relation)}
        />
      </div>
      <TextField
        label={t('phone')}
        hint={t('phoneHint')}
        type="tel"
        inputMode="tel"
        value={phone}
        onValueChange={(next) => set({ phone: next })}
        error={shown(problem.phone)}
        maxLength={16}
      />
    </FormDialog>
  );
}
