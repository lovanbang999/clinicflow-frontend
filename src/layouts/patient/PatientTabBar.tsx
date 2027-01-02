'use client';

import { useTranslations } from 'next-intl';
import { Icon } from '@/components/core/Icon';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { isCurrentPage, PATIENT_PAGES } from './nav';

/** Phones only: the five main screens within reach of the thumb. */
export function PatientTabBar() {
  const t = useTranslations('portal.nav');
  const tUi = useTranslations('ui.menu');
  const path = usePathname();

  return (
    <nav
      aria-label={tUi('main')}
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 rounded-3xl bg-glass p-1.5 shadow-float backdrop-blur-2xl md:hidden print:hidden"
    >
      {PATIENT_PAGES.map((page) => {
        const { key, href, icon } = page;
        const isActive = isCurrentPage(path, page);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'focus-ring flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-medium',
              isActive ? 'bg-soft text-primary' : 'text-muted-ink',
            )}
          >
            <Icon icon={icon} size={22} active={isActive} />
            <span className="max-w-full truncate px-0.5">{t(key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
