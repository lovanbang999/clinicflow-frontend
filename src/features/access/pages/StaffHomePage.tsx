'use client';

import { useTranslations } from 'next-intl';
import { surfaceVariants } from '@/components/core/styles';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/navigation';
import { menuFor } from '@/lib/auth/staff-pages';
import { useAuthStore } from '@/lib/store/authStore';

/** For roles without a screen of their own yet, and for anybody who opens /staff. */
export default function StaffHomePage() {
  const t = useTranslations('staff');
  const user = useAuthStore((state) => state.user);
  if (!user) return null;
  const pages = menuFor(user);

  return (
    <div className="mx-auto max-w-5xl p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {t('home.greeting', { name: user.fullName })}
      </h1>
      <p className="mt-1.5 text-sm text-muted-ink">
        {t(pages.length > 1 ? 'home.intro' : 'home.limited')}
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map(({ key, href, icon: PageIcon }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                surfaceVariants({ look: 'outlined', padding: 'none' }),
                'focus-ring flex items-center gap-3 p-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary',
              )}
            >
              <PageIcon size={24} className="shrink-0 text-primary" />
              {t(`nav.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
