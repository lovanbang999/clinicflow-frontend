'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import {
  HouseIcon,
  ListIcon,
  MapPinIcon,
  MoonIcon,
  StethoscopeIcon,
  TestTubeIcon,
  UserCircleIcon,
  XIcon,
} from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Link, usePathname } from '@/i18n/navigation';
import { homeOf } from '@/lib/auth/landing';
import { BRAND_NAME } from '@/lib/seo/site';
import { useAuthStore } from '@/lib/store/authStore';
import { cn } from '@/lib/utils';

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
  const [isOpen, setIsOpen] = useState(false);

  const account = user ? { href: homeOf(user), label: t('mine') } : { href: '/login', label: t('signIn') };
  const switchTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  const links = LINKS.map(({ key, href, icon }) => {
    const isActive = path === href || path.startsWith(`${href}/`);
    return { href, icon, isActive, label: t(key), current: isActive ? ('page' as const) : undefined };
  });

  return (
    <header
      className="sticky top-0 z-40 bg-glass backdrop-blur-2xl print:hidden"
      onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
    >
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-1 px-4 md:h-16 md:px-6">
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="focus-ring mr-auto flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em] whitespace-nowrap"
        >
          <Image src="/logo.svg" alt="" width={32} height={32} priority />
          <span className="max-[380px]:sr-only">{BRAND_NAME}</span>
        </Link>
        <nav aria-label={tUi('main')} className="mr-auto flex gap-0.5 max-lg:hidden">
          {links.map(({ href, label, icon, isActive, current }) => (
            <Link
              key={href}
              href={href}
              aria-current={current}
              className={cn(
                'focus-ring flex items-center gap-2 rounded-full px-3.5 py-2 font-medium whitespace-nowrap transition-colors',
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
        <LanguageSwitcher />
        <Button variant="ghost" size="icon" aria-label={t('theme')} onClick={switchTheme} className="max-sm:hidden">
          <Icon icon={MoonIcon} size={21} />
        </Button>
        <Button asChild className="ml-1 max-sm:hidden">
          <Link href={account.href}>{account.label}</Link>
        </Button>
        <Button asChild variant="ghost" size="icon" className="sm:hidden">
          <Link href={account.href} aria-label={account.label}>
            <Icon icon={UserCircleIcon} size={23} />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isOpen ? t('close') : tUi('open')}
          aria-expanded={isOpen}
          aria-controls="phone-menu"
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden"
        >
          <Icon icon={isOpen ? XIcon : ListIcon} size={22} />
        </Button>
      </div>
      <nav
        id="phone-menu"
        aria-label={tUi('main')}
        hidden={!isOpen}
        className="absolute inset-x-4 top-full rounded-3xl bg-card p-2 shadow-float lg:hidden dark:bg-surface"
      >
        {links.map(({ href, label, icon, isActive, current }) => (
          <Link
            key={href}
            href={href}
            aria-current={current}
            onClick={() => setIsOpen(false)}
            className={cn(
              'focus-ring flex min-h-12 items-center gap-3 rounded-2xl px-4 font-semibold hover:bg-soft hover:text-primary',
              isActive && 'bg-soft text-primary',
            )}
          >
            <Icon icon={icon} active={isActive} />
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={switchTheme}
          className="focus-ring flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 font-semibold hover:bg-soft hover:text-primary sm:hidden"
        >
          <Icon icon={MoonIcon} />
          {t('theme')}
        </button>
      </nav>
    </header>
  );
}
