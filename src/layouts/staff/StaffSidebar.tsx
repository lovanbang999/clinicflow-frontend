'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { SignOutIcon } from '@phosphor-icons/react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Link, usePathname } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';
import { useUIStore } from '@/lib/store/uiStore';
import { cn } from '@/lib/utils';
import type { User } from '@/types/user';
import { findStaffPage, menuFor } from '@/lib/auth/staff-pages';

const ITEM_CLASS =
  'flex w-full min-w-0 items-center rounded-xl py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1392ec]/40';

export function StaffSidebar({ user }: { user: User }) {
  const t = useTranslations('staff');
  const activeHref = findStaffPage(usePathname())?.href;
  const { logout } = useAuth();
  const isCollapsed = useUIStore((state) => state.isSidebarCollapsed);
  const spacing = isCollapsed ? 'justify-center px-0' : 'gap-3 px-3';

  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-[#e5e7eb] bg-white transition-[width] duration-300',
        isCollapsed ? 'w-[70px]' : 'w-64',
      )}
    >
      <div className={cn('flex shrink-0 items-center', isCollapsed ? 'justify-center px-4 py-5' : 'gap-3 p-6')}>
        <Image src="/logo.svg" alt="" width={36} height={36} className="shrink-0" />
        {!isCollapsed && (
          <div className="min-w-0">
            <p className="truncate text-lg font-bold leading-tight text-[#111518]">{BRAND_NAME}</p>
            <p className="mt-0.5 truncate text-[13px] text-slate-500">{t('tagline')}</p>
          </div>
        )}
      </div>

      <nav aria-label={t('menu')} className={cn('flex-1 space-y-1 py-2', isCollapsed ? 'px-2' : 'px-4')}>
        {menuFor(user).map(({ key, href, icon: ItemIcon }) => {
          const isActive = href === activeHref;
          const label = t(`nav.${key}`);
          return (
            <Link
              key={href}
              href={href}
              title={isCollapsed ? label : undefined}
              aria-label={isCollapsed ? label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                ITEM_CLASS,
                spacing,
                isActive
                  ? 'bg-[#0f75bd] text-white'
                  : 'text-slate-600 hover:bg-[#1392ec]/10 hover:text-[#1392ec]',
              )}
            >
              <ItemIcon size={22} weight={isActive ? 'fill' : 'regular'} className="shrink-0" />
              {!isCollapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className={cn('shrink-0 border-t border-[#f0f3f4]', isCollapsed ? 'p-2' : 'p-4')}>
        <button
          type="button"
          onClick={() => void logout()}
          title={isCollapsed ? t('logout') : undefined}
          aria-label={isCollapsed ? t('logout') : undefined}
          className={cn(ITEM_CLASS, spacing, 'cursor-pointer text-slate-600 hover:bg-red-50 hover:text-red-600')}
        >
          <SignOutIcon size={22} className="shrink-0" />
          {!isCollapsed && <span className="truncate">{t('logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
