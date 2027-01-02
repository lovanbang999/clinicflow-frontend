'use client';

import React, { useState } from 'react';
import { Panel } from '@/components/core/Panel';
import { PasswordField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { useTranslations } from 'next-intl';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { toast } from 'sonner';

export function SecurityTab() {
  const t = useTranslations('receptionistSettings.security');
  const { isLoading, changePassword } = useProfile();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const field = (name: keyof typeof formData) => (
    <PasswordField
      label={t(name)}
      autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
      value={formData[name]}
      onValueChange={(value) => setFormData((prev) => ({ ...prev, [name]: value }))}
    />
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.newPassword.length < 6) {
      toast.error(t('passwordMinLength'));
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error(t('passwordMismatch'));
      return;
    }

    try {
      await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch {
      // Error handled in hook toast
    }
  };

  return (
    <Panel title={t('title')}>
      <p className="mb-5 text-muted-foreground">{t('desc')}</p>
      <form onSubmit={handleSubmit}>
        <div className="grid max-w-md gap-4">
          {field('currentPassword')}
          {field('newPassword')}
          {field('confirmPassword')}
        </div>
        <Button
          type="submit"
          isBusy={isLoading}
          disabled={!formData.currentPassword || !formData.newPassword || !formData.confirmPassword}
          className="mt-5"
        >
          {t(isLoading ? 'savingBtn' : 'saveBtn')}
        </Button>
      </form>
    </Panel>
  );
}
