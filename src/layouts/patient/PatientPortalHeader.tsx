'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ChatCircleIcon, ReceiptIcon, UserCircleIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Icon } from '@/components/core/Icon';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { Link, usePathname } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';
import { cn } from '@/lib/utils';
import type { User } from '@/types/user';
import { AccountMenu } from '../shared/AccountMenu';
import { isCurrentPage, PATIENT_PAGES } from './nav';

export function PatientPortalHeader({ user, hasAssistant }: { user: User; hasAssistant: boolean }) {
  const t = useTranslations('portal');
  const tUi = useTranslations('ui.menu');
  const tDomain = useTranslations('domain.patient');
  const path = usePathname();
  const code = user.patientProfile?.patientCode;

  return (
    <header className="sticky top-0 z-40 bg-glass backdrop-blur-2xl print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 md:h-16 md:px-6">
        <Link
          href="/patient"
          className="focus-ring mr-auto flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em] md:mr-4"
        >
          <Image src="/logo.svg" alt="" width={32} height={32} priority />
          <span className="max-[380px]:sr-only md:max-lg:sr-only">{BRAND_NAME}</span>
        </Link>
        <nav aria-label={tUi('main')} className="mx-auto flex gap-0.5 max-md:hidden">
          {PATIENT_PAGES.map((page) => {
            const isActive = isCurrentPage(path, page);
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'focus-ring flex items-center gap-2 rounded-lg px-3.5 py-2 font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-card font-semibold text-primary shadow-thumb'
                    : 'text-muted-ink hover:bg-fill hover:text-foreground',
                )}
              >
                <Icon icon={page.icon} size={19} active={isActive} className="md:max-lg:hidden" />
                {t(`nav.${page.key}`)}
              </Link>
            );
          })}
        </nav>
        <LanguageSwitcher />
        <NotificationBell />
        <AccountMenu
          name={user.fullName}
          detail={code && tDomain('code', { code })}
          links={[
            { href: '/patient/account', label: t('nav.account'), icon: UserCircleIcon },
            { href: '/patient/invoices', label: t('menu.invoices'), icon: ReceiptIcon },
            ...(hasAssistant
              ? [{ href: '/patient/chat', label: t('menu.chat'), icon: ChatCircleIcon }]
              : []),
          ]}
        />
      </div>
    </header>
  );
}
