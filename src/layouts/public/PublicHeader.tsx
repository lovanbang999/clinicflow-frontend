'use client';

import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import {
  HouseIcon,
  MapPinIcon,
  MoonIcon,
  StethoscopeIcon,
  SunIcon,
  TestTubeIcon,
} from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { Link, usePathname } from '@/i18n/navigation';
import { homeOf } from '@/lib/auth/landing';
import { BRAND_NAME } from '@/lib/seo/site';
import { useAuthStore } from '@/lib/store/authStore';
import { cn } from '@/lib/utils';
import { LogoMark } from './LogoMark';
import { PublicMenu } from './PublicMenu';

const LINKS = [
  { key: 'services', href: '/services', icon: TestTubeIcon },
  { key: 'doctors', href: '/doctors', icon: StethoscopeIcon },
  { key: 'about', href: '/about', icon: HouseIcon },
  { key: 'contact', href: '/about#contact', icon: MapPinIcon },
] as const;

export function PublicHeader() {
  const t = useTranslations('site.nav');
  const tUi = useTranslations('ui.menu');
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const user = useAuthStore((state) => state.user);

  const account = user
    ? { href: homeOf(user), label: t('mine') }
    : { href: '/login', label: t('signIn') };
  const switchTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  const links = LINKS.map(({ key, href, icon }) => {
    const isActive = path === href || path.startsWith(`${href}/`);
    return { href, icon, isActive, label: t(key) };
  });

  return (
    <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-xl backdrop-saturate-150 dark:bg-canvas/80 print:hidden">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center gap-1 px-4 md:h-16 md:px-6">
        <Link
          href="/"
          className="focus-ring mr-auto flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em] whitespace-nowrap"
        >
          <LogoMark />
          <span>{BRAND_NAME}</span>
        </Link>
        <nav aria-label={tUi('main')} className="mr-auto flex gap-0.5 max-lg:hidden">
          {links.map(({ href, label, icon, isActive }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'focus-ring flex items-center gap-2 rounded-lg px-3.5 py-2 font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-card font-semibold text-primary shadow-thumb'
                  : 'text-muted-ink hover:bg-fill hover:text-foreground',
              )}
            >
              <Icon icon={icon} size={19} active={isActive} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 max-sm:hidden">
          <LanguageSwitcher />
          <Button variant="ghost" size="icon" aria-label={t('theme')} onClick={switchTheme}>
            {/* The theme a press switches to. CSS picks it, because the server does not know the theme. */}
            <Icon icon={MoonIcon} size={21} className="dark:hidden" />
            <Icon icon={SunIcon} size={21} className="hidden dark:block" />
          </Button>
          <Button asChild className="ml-1">
            <Link href={account.href}>{account.label}</Link>
          </Button>
        </div>
        <PublicMenu links={links} account={account} />
      </div>
    </header>
  );
}
