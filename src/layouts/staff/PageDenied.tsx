'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { LockKeyIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Button } from '@/components/core/Button';
import { accessApi } from '@/features/access/api/access';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Link } from '@/i18n/navigation';
import type { User } from '@/types/user';
import { staffHome } from '@/lib/auth/staff-pages';

/** Says who is signed in and what to do. The attempt goes to the access log. */
export function PageDenied({ user, path }: { user: User; path: string }) {
  const t = useTranslations('staff');
  const tRole = useTranslations('domain.roles');
  const { logout } = useAuth();

  useEffect(() => {
    accessApi.logDeniedPage(path).catch(() => {});
  }, [path]);

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <Surface padding="none" className="w-full max-w-md p-8">
        <LockKeyIcon size={32} className="text-muted-foreground" />
        <h1 className="mt-4 text-xl font-bold text-foreground">{t('denied.title')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-ink">
          {t('denied.description', {
            name: user.fullName,
            roles: user.roles.map((role) => tRole(role)).join(', '),
          })}{' '}
          {t(user.roles.includes('OWNER') ? 'denied.ownerHint' : 'denied.hint')}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href={staffHome(user)}>{t('denied.goHome')}</Link>
          </Button>
          <Button variant="outline" onClick={() => void logout()}>
            {t('logout')}
          </Button>
        </div>
      </Surface>
    </div>
  );
}
