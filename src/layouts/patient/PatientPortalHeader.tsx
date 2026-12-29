'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { GearSixIcon, UserCircleIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { Link, usePathname } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';
import { cn } from '@/lib/utils';
import type { User } from '@/types/user';
import { AccountMenu } from '../shared/AccountMenu';
import { isCurrentPage, PATIENT_PAGES } from './nav';

export function PatientPortalHeader({ user, className }: { user: User; className?: string }) {
  const t = useTranslations('patientOverview');
  const tUi = useTranslations('ui.menu');
  const path = usePathname();
  const code = user.patientProfile?.patientCode;

  return (
    <header className={cn('sticky top-0 z-40 bg-glass backdrop-blur-2xl print:hidden', className)}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 md:h-16 md:px-6">
        <Link href="/patient" className="focus-ring mr-auto flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em] md:mr-6">
          <Image src="/logo.svg" alt="" width={32} height={32} priority />
          <span className="max-[380px]:sr-only">{BRAND_NAME}</span>
        </Link>
        <nav aria-label={tUi('main')} className="mr-auto flex gap-0.5 max-md:hidden">
          {PATIENT_PAGES.map(({ key, href }) => {
            const isActive = isCurrentPage(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'focus-ring rounded-full px-3.5 py-2 font-medium whitespace-nowrap transition-colors',
                  isActive ? 'bg-soft text-primary' : 'text-muted-ink hover:bg-fill hover:text-foreground',
                )}
              >
                {t(`short.${key}`)}
              </Link>
            );
          })}
        </nav>
        <LanguageSwitcher />
        <NotificationBell />
        <AccountMenu
          name={user.fullName}
          detail={code && t('patientCode', { code })}
          links={[
            { href: '/patient/profile', label: t('myProfile'), icon: UserCircleIcon },
            { href: '/patient/settings', label: t('settings'), icon: GearSixIcon },
          ]}
        />
      </div>
    </header>
  );
}
