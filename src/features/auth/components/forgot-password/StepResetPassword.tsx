'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PasswordField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';

interface StepResetPasswordProps {
  email: string;
  otpCode: string;
  isLoading: boolean;
  onSuccess: () => void;
  onSubmitApi: (email: string, code: string, newPassword: string) => Promise<unknown>;
}

export function StepResetPassword({
  email,
  otpCode,
  isLoading,
  onSuccess,
  onSubmitApi,
}: StepResetPasswordProps) {
  const t = useTranslations('auth.forgotPassword');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const validate = () => {
    if (newPassword.length < 8) {
      setError(t('passwordTooShort'));
      return false;
    }
    if (newPassword !== confirmPassword) {
      setError(t('passwordMismatch'));
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await onSubmitApi(email, otpCode, newPassword);
      onSuccess();
    } catch {
      // error toast handled by useAuth
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <PasswordField
        label={t('newPassword')}
        autoComplete="new-password"
        value={newPassword}
        onValueChange={(next) => {
          setNewPassword(next);
          setError('');
        }}
        disabled={isLoading}
      />
      <PasswordField
        label={t('confirmPassword')}
        autoComplete="new-password"
        value={confirmPassword}
        onValueChange={(next) => {
          setConfirmPassword(next);
          setError('');
        }}
        error={error}
        disabled={isLoading}
      />
      <Button type="submit" isBusy={isLoading} className="w-full">
        {t(isLoading ? 'resetting' : 'resetButton')}
      </Button>
    </form>
  );
}
