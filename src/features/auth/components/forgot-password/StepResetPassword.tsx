'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { Spinner } from '@/components/ui/spinner';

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
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* New password */}
      <div className="space-y-2">
        <Label htmlFor="fp-new-password" className="text-sm font-medium">
          {t('newPassword')} <span className="text-destructive">*</span>
        </Label>
        <PasswordInput
          id="fp-new-password"
          placeholder="••••••••"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (error) setError('');
          }}
          disabled={isLoading}
          toggleTabIndex={-1}
          className={[
            'h-11 bg-card focus-visible:ring-2 focus-visible:ring-primary/25',
            error ? 'border-destructive' : '',
          ].join(' ')}
        />
      </div>

      {/* Confirm password */}
      <div className="space-y-2">
        <Label htmlFor="fp-confirm-password" className="text-sm font-medium">
          {t('confirmPassword')} <span className="text-destructive">*</span>
        </Label>
        <PasswordInput
          id="fp-confirm-password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (error) setError('');
          }}
          disabled={isLoading}
          toggleTabIndex={-1}
          className={[
            'h-11 bg-card focus-visible:ring-2 focus-visible:ring-primary/25',
            error ? 'border-destructive' : '',
          ].join(' ')}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isLoading}
        className="h-11 w-full cursor-pointer rounded-xl bg-primary text-base font-medium shadow-sm hover:bg-primary/90"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Spinner />
            {t('resetting')}
          </span>
        ) : (
          t('resetButton')
        )}
      </Button>
    </form>
  );
}
