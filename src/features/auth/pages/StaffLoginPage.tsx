'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { TextLink } from '@/components/core/TextLink';
import { Notice } from '@/components/core/Notice';
import { PasswordField, TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { authApi } from '@/features/auth/api/auth';
import { AuthFrame } from '@/features/auth/components/AuthFrame';
import { ApiError } from '@/lib/api/client';
import { markActivity } from '@/lib/auth/idle';

type Failure = 'wrong' | 'locked' | 'inactive' | 'tooMany' | 'failed';

const ERROR_KEYS: Record<string, Failure> = {
  'AUTH.LOGIN.INVALID_CREDENTIALS': 'wrong',
  'AUTH.LOGIN.LOCKED': 'locked',
  'AUTH.LOGIN.ACCOUNT_INACTIVE': 'inactive',
};

function errorKey(error: unknown): Failure {
  if (!(error instanceof ApiError)) return 'failed';
  if (error.statusCode === 429) return 'tooMany';
  return ERROR_KEYS[error.messageCode ?? ''] ?? 'failed';
}

/** No role to pick: the account knows its roles. `PublicRoute` opens the next page. */
export default function StaffLoginPage() {
  const t = useTranslations('staff.login');
  const isAfterIdle = useSearchParams().get('reason') === 'idle';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const usernameError = isChecked && !username.trim() ? t('usernameRequired') : undefined;
  const passwordError = isChecked && !password ? t('passwordRequired') : undefined;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsChecked(true);
    setFailure(null);
    if (!username.trim() || !password) return;

    setIsSubmitting(true);
    try {
      // Before the session appears, or an old mark would end it at once
      markActivity();
      await authApi.staffLogin({ username: username.trim(), password });
    } catch (error) {
      setFailure(errorKey(error));
      setIsSubmitting(false);
    }
  };

  return (
    <AuthFrame title={t('title')} subtitle={t('subtitle')}>
      {isAfterIdle && !failure && (
        <div role="status" className="mb-5">
          <Notice title={t('idle')} />
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          label={t('username')}
          value={username}
          onValueChange={setUsername}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          disabled={isSubmitting}
          error={usernameError}
        />

        <PasswordField
          label={t('password')}
          value={password}
          onValueChange={setPassword}
          autoComplete="current-password"
          error={passwordError}
          disabled={isSubmitting}
        />

        {failure && <Notice tone="danger" isAlert title={t(failure)} />}

        <Button type="submit" isBusy={isSubmitting} className="w-full">
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-ink">{t('forgot')}</p>
      <TextLink href="/login" className="mt-2 inline-block text-sm">
        {t('patientLink')}
      </TextLink>
    </AuthFrame>
  );
}
