'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/core/Icon';
import { Link, usePathname } from '@/i18n/navigation';
import { findStaffPage, menuGroupsFor, staffHome } from '@/lib/auth/staff-pages';
import { BRAND_NAME } from '@/lib/seo/site';
import { cn } from '@/lib/utils';
import type { User } from '@/types/user';

interface StaffNavProps {
  user: User;
  /** Icons only. The words stay as tooltips and for screen readers. */
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function StaffNav({ user, isCollapsed = false, onNavigate }: StaffNavProps) {
  const t = useTranslations('staff');
  const activeHref = findStaffPage(usePathname())?.href;
  const groups = menuGroupsFor(user);

  return (
    <>
      <Link
        href={staffHome(user)}
        onClick={onNavigate}
        aria-label={BRAND_NAME}
        className={cn(
          'focus-ring mb-2 flex h-12 shrink-0 items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em]',
          isCollapsed ? 'justify-center' : 'px-2',
        )}
      >
        <Image src="/logo.svg" alt="" width={32} height={32} className="shrink-0" priority />
        {!isCollapsed && <span className="truncate">{BRAND_NAME}</span>}
      </Link>

      <nav aria-label={t('menu')} className="flex flex-col gap-4">
        {groups.map(({ group, pages }) => (
          <div
            key={group}
            role="group"
            aria-label={t(`groups.${group}`)}
            className="flex flex-col gap-0.5"
          >
            {groups.length > 1 && !isCollapsed && (
              <p aria-hidden className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                {t(`groups.${group}`)}
              </p>
            )}
            {pages.map(({ key, href, icon }) => {
              const isActive = href === activeHref;
              const label = t(`nav.${key}`);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  title={isCollapsed ? label : undefined}
                  aria-label={isCollapsed ? label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'focus-ring flex min-h-10 items-center gap-[11px] rounded-lg font-medium transition-colors max-md:min-h-11',
                    isCollapsed ? 'justify-center' : 'px-3',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-ink hover:bg-fill hover:text-foreground',
                  )}
                >
                  <Icon icon={icon} active={isActive} />
                  {!isCollapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </>
  );
}
