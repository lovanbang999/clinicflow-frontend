'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { WarningIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useRouter } from '@/i18n/navigation';

/** In place of what the server could not read. */
export function Unavailable() {
  const t = useTranslations('ui.states');
  const router = useRouter();
  const [isBusy, start] = useTransition();
  return (
    <EmptyState
      icon={WarningIcon}
      tone="error"
      title={t('errorTitle')}
      hint={t('errorHint')}
      className="rounded-2xl bg-card shadow-card"
      action={
        <Button variant="secondary" disabled={isBusy} onClick={() => start(() => router.refresh())}>
          {t('retry')}
        </Button>
      }
    />
  );
}
