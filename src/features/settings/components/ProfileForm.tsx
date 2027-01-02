'use client';

import { useId } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CheckField, TextField } from '@/components/core/fields';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { WEEKDAYS, weekdayName } from '@/lib/weekdays';
import { settingsApi, type ClinicProfile } from '../api/settings';
import { setClinicProfile } from '../hooks/useClinicProfile';

const GROUPS = [
  { title: 'title', fields: ['name', 'address', 'phone', 'email', 'taxId'] },
  { title: 'license', fields: ['licenseNumber', 'facilityCode'] },
  { title: 'station', fields: ['healthStationName', 'healthStationPhone'] },
] as const;
type FieldName = (typeof GROUPS)[number]['fields'][number];

const FIELDS: FieldName[] = GROUPS.flatMap(({ fields }) => [...fields]);
const WIDE = new Set<FieldName>(['name', 'address']);
const TYPES: Partial<Record<FieldName, 'tel' | 'email'>> = {
  phone: 'tel',
  healthStationPhone: 'tel',
  email: 'email',
};
const EMAIL = /^\S+@\S+\.\S+$/;

/** Who the clinic is, as it stands on every paper. */
export function ProfileForm({ profile, onDone }: { profile: ClinicProfile; onDone: () => void }) {
  const t = useTranslations('clinic');
  const locale = useLocale();
  const reasonId = useId();
  const { run, isBusy } = useAction();
  const [form, set] = useForm(
    () =>
      Object.fromEntries(FIELDS.map((name) => [name, profile[name] ?? ''])) as Record<
        FieldName,
        string
      >,
  );
  const [hours, setHours] = useForm(() => ({
    openDays: profile.openDays ?? [],
    openTime: profile.openTime ?? '',
    closeTime: profile.closeTime ?? '',
  }));
  const hoursChanged =
    hours.openTime !== (profile.openTime ?? '') ||
    hours.closeTime !== (profile.closeTime ?? '') ||
    WEEKDAYS.some((day) => hours.openDays.includes(day) !== !!profile.openDays?.includes(day));
  const changed = FIELDS.filter((name) => form[name].trim() !== (profile[name] ?? ''));

  const problem = () => {
    if (!form.name.trim()) return t('profile.nameNeeded');
    if (changed.includes('email') && !EMAIL.test(form.email.trim())) return t('profile.emailWrong');
    if (
      hoursChanged &&
      !(hours.openDays.length && hours.openTime && hours.closeTime > hours.openTime)
    ) {
      return t('profile.hoursWrong');
    }
    return changed.length || hoursChanged ? null : t('profile.unchanged');
  };
  const reason = problem();

  return (
    <form
      noValidate
      className="grid max-w-[920px] gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (reason) return;
        void run(
          () =>
            settingsApi.updateClinicProfile({
              ...Object.fromEntries(changed.map((name) => [name, form[name].trim()])),
              ...(hoursChanged && hours),
            }),
          {
            done: t('saved'),
            then: (saved) => {
              setClinicProfile(saved);
              onDone();
            },
          },
        );
      }}
    >
      {GROUPS.map(({ title, fields }) => (
        <Panel key={title} title={t(`profile.${title}`)}>
          {title === 'title' && (
            <p className="-mt-1 mb-4 text-sm text-muted-foreground">{t('profile.text')}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((name) => (
              <TextField
                key={name}
                className={WIDE.has(name) ? 'sm:col-span-2' : undefined}
                label={t(`profile.${name}`)}
                hint={name === 'facilityCode' ? t('profile.facilityHint') : undefined}
                type={TYPES[name]}
                maxLength={name === 'address' ? 500 : 200}
                value={form[name]}
                onValueChange={(value) => set({ [name]: value })}
              />
            ))}
          </div>
        </Panel>
      ))}
      <Panel title={t('profile.hours')}>
        <p className="-mt-1 mb-4 text-sm text-muted-foreground">{t('profile.hoursText')}</p>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('profile.openDays')}</legend>
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:flex sm:flex-wrap">
            {WEEKDAYS.map((day) => (
              <CheckField
                key={day}
                label={weekdayName(locale, day)}
                checked={hours.openDays.includes(day)}
                onCheckedChange={(isOpen) =>
                  setHours({
                    openDays: WEEKDAYS.filter((one) =>
                      one === day ? isOpen : hours.openDays.includes(one),
                    ),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:max-w-sm">
          {(['openTime', 'closeTime'] as const).map((name) => (
            <TextField
              key={name}
              type="time"
              label={t(`profile.${name}`)}
              value={hours[name]}
              onValueChange={(value) => setHours({ [name]: value })}
            />
          ))}
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={!!reason || isBusy}
          aria-describedby={reason ? reasonId : undefined}
        >
          {t('profile.save')}
        </Button>
        {reason && (
          <p id={reasonId} className="text-sm text-muted-foreground">
            {reason}
          </p>
        )}
      </div>
    </form>
  );
}
