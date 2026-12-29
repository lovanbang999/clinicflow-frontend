'use client';

import { useTranslations } from 'next-intl';
import { SidebarSimpleIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { usePathname } from '@/i18n/navigation';
import { useUIStore } from '@/lib/store/uiStore';
import { getLeadingInitials } from '@/lib/utils/helpers';
import type { User } from '@/types/user';
import { findStaffPage } from '@/lib/auth/staff-pages';

export function StaffHeader({ user }: { user: User }) {
  const t = useTranslations('staff');
  const page = findStaffPage(usePathname());
  const toggleSidebar = useUIStore((state) => state.toggleSidebarCollapsed);

  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-[#e5e7eb] bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={t('toggleMenu')}
          className="cursor-pointer rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
        >
          <SidebarSimpleIcon size={22} />
        </button>
        <p className="truncate text-lg font-bold tracking-tight text-[#111518] sm:text-xl">
          {page && t(`nav.${page.key}`)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <LanguageSwitcher />
        <NotificationBell />
        <div className="flex items-center gap-3 border-l border-[#e5e7eb] pl-3 sm:pl-5">
          <div className="hidden max-w-60 text-right md:block">
            <p className="truncate text-sm font-bold leading-tight text-[#111518]">{user.fullName}</p>
            <p className="truncate text-[13px] text-slate-500">
              {user.roles.map((role) => t(`roles.${role}`)).join(', ')}
            </p>
          </div>
          <div
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1392ec]/10 text-sm font-bold text-[#0f75bd]"
          >
            {getLeadingInitials(user.fullName)}
          </div>
        </div>
      </div>
    </header>
  );
}
