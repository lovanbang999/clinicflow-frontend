'use client';

import { useLocale, useTranslations } from 'next-intl';
import { CaretDownIcon, GlobeIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { usePathname, useRouter } from '@/i18n/navigation';
import { PSEUDO_LOCALE, routing } from '@/i18n/routing';
import { rememberChoice, saveLanguage } from '@/lib/api/locale';
import { useAuthStore } from '@/lib/store/authStore';
import { keepTypedText } from '@/lib/typed-text';
import { languageName } from '@/lib/utils/language-name';

type Locale = (typeof routing.locales)[number];

/** Every language by its own name. */
function nameOf(locale: Locale) {
  if (locale === PSEUDO_LOCALE) return 'Pseudo';
  return languageName(locale, locale);
}

export function LanguageSwitcher() {
  const t = useTranslations('ui.language');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const isSignedIn = useAuthStore((state) => state.user !== null);

  const choose = (next: Locale) => {
    if (next === locale) return;
    if (isSignedIn) void saveLanguage(next).catch(() => {});
    else rememberChoice(next);
    keepTypedText(next);
    // The address keeps its query: filters and the page to return to
    router.replace(pathname + window.location.search, { locale: next, scroll: false });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-1.5 px-3 font-medium" aria-label={`${t('label')}: ${nameOf(locale)}`}>
          <Icon icon={GlobeIcon} />
          <span className="uppercase">{locale.slice(0, 2)}</span>
          <CaretDownIcon className="size-3" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={(next) => choose(next as Locale)}>
          {routing.locales.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} lang={option}>
              {nameOf(option)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
