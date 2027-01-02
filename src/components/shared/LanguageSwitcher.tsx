'use client';

import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import { useLocale, useTranslations } from 'next-intl';
import { CaretDownIcon, CheckIcon, GlobeIcon } from '@phosphor-icons/react';
import { Button } from '@/components/core/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { LANGUAGES, PSEUDO_LOCALE, routing } from '@/i18n/routing';
import { rememberChoice, saveLanguage } from '@/lib/api/locale';
import { useAuthStore } from '@/lib/store/authStore';
import { keepTypedText } from '@/lib/typed-text';
import { languageName } from '@/lib/utils/language-name';
import { cn } from '@/lib/utils';

type Locale = (typeof routing.locales)[number];

/** Every language by its own name. */
function nameOf(locale: Locale) {
  if (locale === PSEUDO_LOCALE) return 'Pseudo';
  return languageName(locale, locale);
}

function codeOf(locale: Locale) {
  if (locale === PSEUDO_LOCALE) return 'XA';
  return locale.slice(0, 2).toUpperCase();
}

function LocaleFlag({ locale }: { locale: Locale }) {
  if (locale === 'vi') {
    return (
      <svg
        viewBox="0 0 24 16"
        aria-hidden="true"
        className="h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-border/70"
      >
        <rect width="24" height="16" fill="#DA251D" />
        <polygon
          fill="#FFCD00"
          points="12,3.2 13.18,6.82 17,6.82 13.91,9.06 15.09,12.68 12,10.44 8.91,12.68 10.09,9.06 7,6.82 10.82,6.82"
        />
      </svg>
    );
  }

  if (locale === 'en') {
    return (
      <svg
        viewBox="0 0 24 16"
        aria-hidden="true"
        className="h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-border/70"
      >
        <rect width="24" height="16" fill="#012169" />
        <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
        <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.6" />
        <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="5.2" />
        <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="3" />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-3.5 w-5 shrink-0 items-center justify-center text-muted-foreground"
    >
      <GlobeIcon className="size-4" />
    </span>
  );
}

function LanguageOption({ option, muted = false }: { option: Locale; muted?: boolean }) {
  return (
    <DropdownMenuPrimitive.RadioItem
      value={option}
      lang={option}
      className={cn(
        'relative flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm outline-hidden select-none transition-colors',
        'hover:bg-muted focus:bg-muted',
        muted ? 'text-muted-foreground' : 'text-foreground',
        'data-[state=checked]:font-semibold data-[state=checked]:text-foreground',
      )}
    >
      <LocaleFlag locale={option} />
      <span className="flex-1 truncate">{nameOf(option)}</span>
      <span className="flex shrink-0 items-center gap-2">
        {muted && (
          <span aria-hidden="true" className="text-xs font-normal text-muted-foreground/70">
            dev
          </span>
        )}
        <DropdownMenuPrimitive.ItemIndicator className="flex items-center text-primary">
          <CheckIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
    </DropdownMenuPrimitive.RadioItem>
  );
}

function useChangeLanguage() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const isSignedIn = useAuthStore((state) => state.user !== null);

  return (next: Locale) => {
    if (next === locale) return;
    if (isSignedIn) void saveLanguage(next).catch(() => {});
    else rememberChoice(next);
    keepTypedText(next);
    // The address keeps its query: filters and the page to return to
    router.replace(pathname + window.location.search, { locale: next, scroll: false });
  };
}

/** Every language in sight, for a menu with room for it. */
export function LanguageChoice() {
  const t = useTranslations('ui.language');
  const choose = useChangeLanguage();

  return (
    <SegmentedControl<Locale>
      label={t('label')}
      value={useLocale() as Locale}
      onValueChange={choose}
      options={LANGUAGES.map((option) => ({
        value: option,
        label: <span lang={option}>{nameOf(option)}</span>,
      }))}
      className="w-full"
    />
  );
}

export function LanguageSwitcher() {
  const t = useTranslations('ui.language');
  const locale = useLocale() as Locale;
  const choose = useChangeLanguage();
  const hasPseudo = (routing.locales as readonly string[]).includes(PSEUDO_LOCALE);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="group h-9 gap-2 rounded-lg px-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground"
          aria-label={`${t('label')}: ${nameOf(locale)}`}
        >
          <LocaleFlag locale={locale} />
          <span className="text-foreground">{codeOf(locale)}</span>
          <CaretDownIcon
            className="size-3 transition-transform duration-150 group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="w-48 min-w-0 rounded-xl border border-border/80 bg-popover p-1 shadow-float"
      >
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(next) => choose(next as Locale)}
          className="grid gap-0.5"
        >
          {LANGUAGES.map((option) => (
            <LanguageOption key={option} option={option} />
          ))}
          {hasPseudo && (
            <>
              <DropdownMenuSeparator className="mx-1.5 my-1" />
              <LanguageOption option={PSEUDO_LOCALE} muted />
            </>
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
