'use client';

import { useLocale, useTranslations } from 'next-intl';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface PrintSheetProps {
  /** Shown to the right of the clinic name, for example the document number. */
  header: React.ReactNode;
  children: React.ReactNode;
  /** Names and signatures. Left out of every translation. */
  signature?: React.ReactNode;
  className?: string;
}

/**
 * An A4 page. The official copy is the Vietnamese one, as the regulations ask.
 * In any other language it says that it is a translation and nobody signs it.
 * Paper stays white in dark mode.
 */
export function PrintSheet({ header, children, signature, className }: PrintSheetProps) {
  const t = useTranslations('domain.print');
  const isTranslation = useLocale() !== routing.defaultLocale;

  return (
    <article
      data-theme="paper"
      className={cn(
        'mx-auto w-full max-w-[820px] rounded-md border border-border bg-card px-12 py-11 text-sm text-foreground shadow-card max-sm:px-5 max-sm:py-6 print:m-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none',
        className,
      )}
    >
      <header className="border-b border-border pb-4">{header}</header>
      {isTranslation && (
        <p className="mt-4 rounded-md border border-border px-3.5 py-2">
          <strong className="font-semibold">{t('translation')}.</strong> {t('notOfficial')}
        </p>
      )}
      <div className="pt-5">{children}</div>
      {!isTranslation && signature && <footer className="pt-8">{signature}</footer>}
    </article>
  );
}
