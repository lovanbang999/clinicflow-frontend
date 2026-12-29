'use client';

import { useTranslations } from 'next-intl';
import { WifiSlashIcon } from '@phosphor-icons/react';
import { Button } from './button';
import { Icon } from './icon';

/** Says that a live board has stopped moving, so nobody trusts old numbers. */
export function ConnectionNotice({ isLost, onReload }: { isLost: boolean; onReload: () => void }) {
  const t = useTranslations('ui.connection');
  if (!isLost) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl bg-warn-soft px-4 py-2.5 text-warn"
    >
      <Icon icon={WifiSlashIcon} active />
      <p className="min-w-0 flex-1 font-medium">{t('lost')}</p>
      <Button size="sm" variant="secondary" onClick={onReload}>
        {t('reload')}
      </Button>
    </div>
  );
}
