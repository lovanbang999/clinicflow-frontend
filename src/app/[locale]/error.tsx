'use client';

import { useTranslations } from 'next-intl';
import { WarningCircleIcon } from '@phosphor-icons/react';
import { Button } from '@/components/core/Button';

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('ui');
  return (
    <div
      role="alert"
      className="flex min-h-[70dvh] flex-col items-center justify-center p-6 text-center"
    >
      <WarningCircleIcon size={40} weight="fill" aria-hidden className="text-destructive" />
      <h1 className="mt-4 text-2xl font-bold">{t('crash.title')}</h1>
      <p className="mt-1 text-muted-foreground">{t('crash.description')}</p>
      <Button className="mt-6" onClick={reset}>
        {t('states.retry')}
      </Button>
    </div>
  );
}
