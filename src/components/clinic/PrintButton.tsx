'use client';

import { PrinterIcon } from '@phosphor-icons/react';
import { useLocale, useTranslations, type Locale } from 'next-intl';
import { Button } from '@/components/core/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { routing } from '@/i18n/routing';

interface PrintButtonProps {
  label: string;
  onPrint: (language: Locale) => void;
}

/**
 * Prints the official copy, which is in Vietnamese. People who work in another
 * language can also print a translation, which says that it is one.
 */
export function PrintButton({ label, onPrint }: PrintButtonProps) {
  const t = useTranslations('ui.print');
  const locale = useLocale();

  if (locale === routing.defaultLocale) {
    return (
      <Button variant="outline" onClick={() => onPrint(locale)}>
        <PrinterIcon size={18} aria-hidden />
        {label}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <PrinterIcon size={18} aria-hidden />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onPrint(routing.defaultLocale)}>
          {t('official')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onPrint(locale)}>{t('translation')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
