'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/core/Button';
import { TextField } from '@/components/core/fields';
import { Panel } from '@/components/core/Panel';

interface PersonalInfoTabProps {
  fullName: string;
  setFullName: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  onSave: () => void;
  savingProfile: boolean;
  isLoading: boolean;
}

export function PersonalInfoTab({
  fullName,
  setFullName,
  phone,
  setPhone,
  email,
  onSave,
  savingProfile,
  isLoading,
}: PersonalInfoTabProps) {
  const t = useTranslations('doctorSettings.personal');
  return (
    <Panel title={t('title')}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t('fullName')} value={fullName} onValueChange={setFullName} />
        <TextField
          label={t('phone')}
          type="tel"
          value={phone}
          onValueChange={setPhone}
          placeholder={t('phonePlaceholder')}
        />
        <TextField label={t('email')} value={email} onValueChange={() => {}} disabled />
      </div>
      <Button className="mt-5" isBusy={savingProfile} disabled={isLoading} onClick={onSave}>
        {t(savingProfile ? 'saving' : 'saveBtn')}
      </Button>
    </Panel>
  );
}
