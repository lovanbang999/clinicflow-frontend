'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { authApi } from '@/features/auth/api/auth';
import { AuthFrame } from '@/features/auth/components/AuthFrame';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { Link } from '@/i18n/navigation';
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
        <p role="status" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-primary">
          {t('idle')}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="username">{t('username')}</Label>
          <Input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            disabled={isSubmitting}
            aria-invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? 'username-error' : undefined}
            className="h-11 rounded-xl"
          />
          {usernameError && (
            <p id="username-error" className="text-sm text-destructive">
              {usernameError}
            </p>
          )}
        </div>

        <PasswordField
          label={t('password')}
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          showLabel={t('showPassword')}
          hideLabel={t('hidePassword')}
          error={passwordError}
          disabled={isSubmitting}
        />

        {failure && (
          <p role="alert" className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
            {t(failure)}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl bg-primary text-base hover:bg-primary/90"
        >
          {isSubmitting && <Spinner />}
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-ink">{t('forgot')}</p>
      <Link href="/login" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
        {t('patientLink')}
      </Link>
    </AuthFrame>
  );
}
