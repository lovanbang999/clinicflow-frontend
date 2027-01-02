'use client';

import { useTranslations } from 'next-intl';
import { PlusIcon, XIcon } from '@phosphor-icons/react';
import { CheckField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { MESSAGE_CHANNELS, type MessageChannel, type Relative } from '@/types';
import {
  patientsDeskApi,
  RELATIONS,
  type PatientFile,
  type Relation,
} from '../../api/patients-desk';
import { missingIn, PatientFields, toNewPatient, type PersonForm } from './PatientFields';

const TEXTS = [
  'address',
  'occupation',
  'workplace',
  'ethnicity',
  'nationality',
  'email',
  'emergencyContactName',
  'emergencyContactPhone',
] as const;

const isRelation = (relation: string): relation is Relation =>
  (RELATIONS as readonly string[]).includes(relation);

interface PatientDialogProps {
  /** Without it a new profile is made. */
  file?: PatientFile;
  onClose: () => void;
  onSaved: (file: PatientFile) => void;
}

/** Everything the desk writes down about a person. Nothing about their health. */
export function PatientDialog({ file, onClose, onSaved }: PatientDialogProps) {
  const t = useTranslations('patientDesk');
  const tRelation = useTranslations('domain.relation');
  const tChannel = useTranslations('domain.channel');
  const { run, isBusy } = useAction();
  const [person, setPerson] = useForm<PersonForm>(() => ({
    fullName: file?.fullName ?? '',
    dateOfBirth: file?.dateOfBirth?.slice(0, 10) ?? '',
    gender: file?.gender ?? '',
    phone: file?.phone ?? '',
    nationalId: file?.nationalId ?? '',
    sharesPhone: false,
  }));
  const [texts, setTexts] = useForm(
    () =>
      Object.fromEntries(TEXTS.map((name) => [name, file?.[name] ?? ''])) as Record<
        (typeof TEXTS)[number],
        string
      >,
  );
  const [more, setMore] = useForm<{
    relatives: Relative[];
    notice: boolean;
    reminders: boolean;
    channel: MessageChannel;
    statistics: boolean;
  }>(() => ({
    relatives:
      file?.relatives.map(({ fullName, relation, phone, isGuardian }) => ({
        fullName,
        relation,
        phone,
        isGuardian,
      })) ?? [],
    notice: !!file?.dataNoticeAt,
    reminders: file?.allowsReminders ?? false,
    channel: file?.messageChannel ?? 'SMS',
    statistics: file?.allowsStatistics ?? false,
  }));
  const missing = missingIn(person);
  const changeRelative = (index: number, change: Partial<Relative>) =>
    setMore({
      relatives: more.relatives.map((relative, i) =>
        i === index ? { ...relative, ...change } : relative,
      ),
    });

  const save = async () => {
    const id = file?.id ?? (await patientsDeskApi.create(toNewPatient(person))).id;
    return patientsDeskApi.update(id, {
      ...toNewPatient(person),
      ...Object.fromEntries(TEXTS.map((name) => [name, texts[name].trim() || undefined])),
      relatives: more.relatives
        .filter(({ fullName }) => fullName.trim())
        .map(({ fullName, relation, phone, isGuardian }) => ({
          fullName: fullName.trim(),
          relation,
          phone: phone || undefined,
          isGuardian: !!isGuardian,
        })),
      dataNotice: more.notice,
      allowsReminders: more.reminders,
      messageChannel: more.channel,
      allowsStatistics: more.statistics,
    });
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t(file ? 'editTitle' : 'newTitle')}
      description={file?.patientCode}
      submitLabel={t('form.save')}
      isBusy={isBusy}
      blocked={missing && t(`form.${missing}`)}
      onSubmit={() => run(save, { done: t('saved'), then: onSaved })}
    >
      <PatientFields form={person} onChange={setPerson} />
      <CheckField
        label={t('form.sharesPhone')}
        checked={person.sharesPhone}
        onCheckedChange={(sharesPhone) => setPerson({ sharesPhone })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXTS.map((name) => (
          <TextField
            key={name}
            label={t(`form.${name}`)}
            type={name === 'email' ? 'email' : name === 'emergencyContactPhone' ? 'tel' : 'text'}
            value={texts[name]}
            onValueChange={(text) => setTexts({ [name]: text })}
            maxLength={name === 'address' ? 300 : 150}
            className={name === 'address' ? 'sm:col-span-2' : undefined}
          />
        ))}
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-3 font-semibold">{t('form.relatives')}</legend>
        {more.relatives.map((relative, index) => (
          <div key={index} className="grid gap-3 rounded-2xl bg-muted p-4 sm:grid-cols-3">
            <TextField
              label={t('form.relativeName')}
              value={relative.fullName}
              onValueChange={(fullName) => changeRelative(index, { fullName })}
              maxLength={100}
            />
            <SelectField
              label={t('form.relation')}
              value={isRelation(relative.relation) ? relative.relation : 'OTHER'}
              onValueChange={(relation) => changeRelative(index, { relation })}
              options={RELATIONS.map((value) => ({ value, label: tRelation(value) }))}
            />
            <TextField
              label={t('form.phone')}
              type="tel"
              value={relative.phone ?? ''}
              onValueChange={(phone) => changeRelative(index, { phone })}
              maxLength={15}
            />
            <CheckField
              label={t('form.guardian')}
              checked={!!relative.isGuardian}
              onCheckedChange={(isGuardian) => changeRelative(index, { isGuardian })}
              className="sm:col-span-2"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="justify-self-end"
              onClick={() => setMore({ relatives: more.relatives.filter((_, i) => i !== index) })}
            >
              <Icon icon={XIcon} size={16} />
              {t('form.removeRelative', { name: relative.fullName })}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="justify-self-start"
          onClick={() =>
            setMore({
              relatives: [
                ...more.relatives,
                { fullName: '', relation: 'MOTHER', phone: '', isGuardian: false },
              ],
            })
          }
        >
          <Icon icon={PlusIcon} size={16} />
          {t('form.addRelative')}
        </Button>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="mb-3 font-semibold">{t('file.consents')}</legend>
        <CheckField
          label={t('form.dataNotice')}
          checked={more.notice}
          disabled={!!file?.dataNoticeAt}
          onCheckedChange={(notice) => setMore({ notice })}
        />
        <CheckField
          label={t('form.allowsReminders')}
          checked={more.reminders}
          onCheckedChange={(reminders) => setMore({ reminders })}
        />
        {more.reminders && (
          <SelectField
            className="max-w-sm"
            label={t('form.messageChannel')}
            hint={t('form.messageChannelHint')}
            value={more.channel}
            onValueChange={(channel) => setMore({ channel })}
            options={MESSAGE_CHANNELS.map((value) => ({ value, label: tChannel(value) }))}
          />
        )}
        <CheckField
          label={t('form.allowsStatistics')}
          checked={more.statistics}
          onCheckedChange={(statistics) => setMore({ statistics })}
        />
      </fieldset>
    </FormDialog>
  );
}
