'use client';

import { useTranslations } from 'next-intl';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { Link } from '@/i18n/navigation';

export function StepDone() {
  const t = useTranslations('auth.forgotPassword');
  return (
    <div className="grid justify-items-center gap-6">
      <span className="grid size-15 place-items-center rounded-full bg-done-soft text-done">
        <Icon icon={CheckCircleIcon} active size={30} />
      </span>
      <Button asChild className="w-full">
        <Link href="/login">{t('backToLogin')}</Link>
      </Button>
    </div>
  );
}
