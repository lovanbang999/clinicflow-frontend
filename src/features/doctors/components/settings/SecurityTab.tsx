'use client';

import { Panel } from '@/components/core/Panel';
import { PasswordField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { useTranslations } from 'next-intl';

interface SecurityTabProps {
  currentPassword: string;
  setCurrentPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  onSave: () => void;
  savingPassword: boolean;
}

export function SecurityTab({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  onSave,
  savingPassword,
}: SecurityTabProps) {
  const t = useTranslations('doctorSettings.security');

  return (
    <Panel title={t('title')}>
      <div className="grid max-w-md gap-4">
        <PasswordField
          label={t('currentPassword')}
          autoComplete="current-password"
          value={currentPassword}
          onValueChange={setCurrentPassword}
        />
        <PasswordField
          label={t('newPassword')}
          autoComplete="new-password"
          value={newPassword}
          onValueChange={setNewPassword}
        />
        <PasswordField
          label={t('confirmPassword')}
          autoComplete="new-password"
          value={confirmPassword}
          onValueChange={setConfirmPassword}
        />
      </div>
      <Button
        className="mt-5"
        isBusy={savingPassword}
        disabled={!currentPassword || !newPassword || !confirmPassword}
        onClick={onSave}
      >
        {t(savingPassword ? 'saving' : 'saveBtn')}
      </Button>
    </Panel>
  );
}
