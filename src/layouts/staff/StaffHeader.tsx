'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ListIcon, SidebarSimpleIcon, UserCircleIcon, WarningIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { usePathname } from '@/i18n/navigation';
import { findStaffPage, menuFor } from '@/lib/auth/staff-pages';
import { useUIStore } from '@/lib/store/uiStore';
import type { User } from '@/types/user';
import { AccountMenu } from '../shared/AccountMenu';
import { QuickSearch } from './QuickSearch';
import { StaffNav } from './StaffNav';

export function StaffHeader({ user }: { user: User }) {
  const t = useTranslations('staff');
  const tRole = useTranslations('domain.roles');
  const page = findStaffPage(usePathname());
  const toggleSidebar = useUIStore((state) => state.toggleSidebarCollapsed);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const account = menuFor(user).find(({ key }) => key === 'account');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'b' || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSidebar]);

  return (
    <header className="flex h-16 shrink-0 items-center gap-1 px-2.5 md:px-6 print:hidden">
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label={t('menu')}>
            <Icon icon={ListIcon} size={22} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" aria-describedby={undefined} className="w-[290px] p-3">
          <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
          <StaffNav user={user} onNavigate={() => setIsMenuOpen(false)} />
          <QuickSearch user={user} onDone={() => setIsMenuOpen(false)} className="mt-4" />
        </SheetContent>
      </Sheet>
      <Button
        variant="ghost"
        size="icon"
        className="max-md:hidden"
        onClick={toggleSidebar}
        aria-label={t('toggleMenu')}
      >
        <Icon icon={SidebarSimpleIcon} size={22} />
      </Button>
      <p className="min-w-0 flex-1 truncate font-semibold">{page && t(`nav.${page.key}`)}</p>

      <QuickSearch user={user} className="w-[300px] max-lg:hidden" />
      <LanguageSwitcher />
      <NotificationBell />
      <AccountMenu
        name={user.fullName}
        detail={user.roles.map((role) => tRole(role)).join(', ')}
        links={[
          ...(account
            ? [{ href: account.href, label: t('nav.account'), icon: UserCircleIcon }]
            : []),
          { href: '/staff/incidents', label: t('reportIncident'), icon: WarningIcon },
        ]}
      />
    </header>
  );
}
