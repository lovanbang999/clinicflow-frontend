'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ListIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Link, usePathname } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';
import { cn } from '@/lib/utils';

export function LandingNavbar() {
  const t = useTranslations('landing.navbar');
  const tUi = useTranslations('ui.menu');
  const path = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const links = [
    { href: '/', label: t('home') },
    { href: '/services', label: t('findCare') },
    { href: '/doctors', label: t('doctors') },
    { href: '/about', label: t('about') },
  ].map((link) => ({
    ...link,
    isActive: path === link.href || (link.href !== '/' && path.startsWith(`${link.href}/`)),
  }));

  return (
    <header className="sticky top-0 z-40 bg-glass backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring mr-auto flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em] whitespace-nowrap md:mr-6">
          <Image src="/logo.svg" alt="" width={32} height={32} priority />
          {BRAND_NAME}
        </Link>
        <nav aria-label={tUi('main')} className="mr-auto flex gap-0.5 max-md:hidden">
          {links.map(({ href, label, isActive }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'focus-ring rounded-full px-3.5 py-2 font-medium whitespace-nowrap transition-colors',
                isActive ? 'bg-soft text-primary' : 'text-muted-ink hover:bg-fill hover:text-foreground',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <LanguageSwitcher />
        <Button asChild variant="ghost" className="max-md:hidden">
          <Link href="/login">{t('login')}</Link>
        </Button>
        <Button asChild className="max-md:hidden">
          <Link href="/patient/book">{t('register')}</Link>
        </Button>

        <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label={tUi('open')}>
              <Icon icon={ListIcon} size={22} />
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" aria-describedby={undefined}>
            <SheetTitle>{BRAND_NAME}</SheetTitle>
            <nav aria-label={tUi('main')} className="mt-4 flex flex-col gap-0.5">
              {links.map(({ href, label, isActive }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'focus-ring flex min-h-12 items-center rounded-xl px-3 font-medium',
                    isActive ? 'bg-soft text-primary' : 'text-muted-ink',
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid gap-2">
              <Button asChild size="lg">
                <Link href="/patient/book">{t('register')}</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/login">{t('login')}</Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
