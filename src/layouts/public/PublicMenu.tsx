'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ListIcon, XIcon, type Icon as Glyph } from '@phosphor-icons/react';
import { LanguageChoice } from '@/components/shared/LanguageSwitcher';
import { ThemeSwitch } from '@/components/shared/ThemeSwitch';
import { Button } from '@/components/core/Button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Icon } from '@/components/core/Icon';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

interface PublicMenuProps {
  links: { href: string; label: string; icon: Glyph; isActive: boolean }[];
  account: { href: string; label: string };
}

/** Below `lg` it holds the pages. On a phone also what the header has no room for: language, theme and account. */
export function PublicMenu({ links, account }: PublicMenuProps) {
  const t = useTranslations('ui');
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('menu.open')} className="lg:hidden">
          <Icon icon={ListIcon} size={24} />
        </Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined} className="min-w-70">
        <DrawerHeader className="h-14 flex-row items-center justify-between border-b border-border py-0 pr-2 md:h-16">
          <DrawerTitle className="text-[17px]">{t('menu.title')}</DrawerTitle>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon" aria-label={t('close')}>
              <Icon icon={XIcon} />
            </Button>
          </DrawerClose>
        </DrawerHeader>
        <nav
          aria-label={t('menu.main')}
          className="grid min-h-0 content-start gap-1 overflow-y-auto p-2"
        >
          {links.map(({ href, label, icon, isActive }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              onClick={close}
              className={cn(
                'focus-ring flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium hover:bg-fill',
                isActive && 'bg-soft font-semibold text-primary hover:bg-soft',
              )}
            >
              <Icon icon={icon} active={isActive} />
              {label}
            </Link>
          ))}
        </nav>
        {/* A press that slips sideways here must not pull the drawer */}
        <DrawerFooter data-vaul-no-drag className="gap-4 border-t border-border sm:hidden">
          <div className="grid gap-2">
            <p aria-hidden className="text-sm text-muted-ink">
              {t('language.label')}
            </p>
            <LanguageChoice />
          </div>
          <div className="flex items-center justify-between gap-2">
            <p aria-hidden className="text-sm text-muted-ink">
              {t('theme.label')}
            </p>
            <ThemeSwitch compact />
          </div>
          <Button asChild size="lg">
            <Link href={account.href} onClick={close}>
              {account.label}
            </Link>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
