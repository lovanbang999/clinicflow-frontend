'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { LockKeyIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { accessApi } from '@/features/access/api/access';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Link } from '@/i18n/navigation';
import type { User } from '@/types/user';
import { staffHome } from '@/lib/auth/staff-pages';

/** Says who is signed in and what to do. The attempt goes to the access log. */
export function PageDenied({ user, path }: { user: User; path: string }) {
  const t = useTranslations('staff');
  const { logout } = useAuth();

  useEffect(() => {
    accessApi.logDeniedPage(path).catch(() => {});
  }, [path]);

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-8">
        <LockKeyIcon size={32} className="text-slate-500" />
        <h1 className="mt-4 text-xl font-bold text-[#111518]">{t('denied.title')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t('denied.description', {
            name: user.fullName,
            roles: user.roles.map((role) => t(`roles.${role}`)).join(', '),
          })}{' '}
          {t(user.roles.includes('OWNER') ? 'denied.ownerHint' : 'denied.hint')}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="bg-[#0f75bd] hover:bg-[#0b5c96]">
            <Link href={staffHome(user)}>{t('denied.goHome')}</Link>
          </Button>
          <Button variant="outline" onClick={() => void logout()} className="cursor-pointer">
            {t('logout')}
          </Button>
        </div>
      </div>
    </div>
  );
}
