'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { validateEmail } from '@/lib/utils/validators';

interface StepEmailProps {
  email: string;
  onChange: (email: string) => void;
  isLoading: boolean;
  onSuccess: () => void;
  onSubmitApi: (email: string) => Promise<unknown>;
}

export function StepEmail({ email, onChange, isLoading, onSuccess, onSubmitApi }: StepEmailProps) {
  const t = useTranslations('auth.forgotPassword');
  const tValidation = useTranslations('validation');
  const tFields = useTranslations('validation.fields');

  const [error, setError] = useState('');

  const validate = () => {
    if (!email) {
      setError(tValidation('required', { field: tFields('email') }));
      return false;
    }
    if (!validateEmail(email)) {
      setError(tValidation('email'));
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await onSubmitApi(email);
      onSuccess();
    } catch {
      // error toast already shown by useAuth
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <TextField
        label={t('email')}
        type="email"
        autoComplete="email"
        value={email}
        onValueChange={(next) => {
          onChange(next);
          setError('');
        }}
        error={error}
        disabled={isLoading}
        autoFocus
      />
      <Button type="submit" isBusy={isLoading} className="w-full">
        {t(isLoading ? 'sending' : 'submitButton')}
      </Button>
    </form>
  );
}
