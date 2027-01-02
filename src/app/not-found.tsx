import './globals.css';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/core/styles';
import { LANGUAGES, routing } from '@/i18n/routing';
import { NotFoundNumber } from '@/layouts/public/NotFoundNumber';
import { fontVariables } from '@/styles/fonts';

/** For addresses without a language: says it in every language there is. */
export default async function NotFound() {
  const pages = await Promise.all(
    LANGUAGES.map(async (locale) => ({
      locale,
      t: await getTranslations({ locale, namespace: 'site.notFound' }),
    })),
  );
  return (
    <html lang={routing.defaultLocale} className={fontVariables}>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-10 bg-surface p-6 text-center">
        <NotFoundNumber />
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-16">
          {pages.map(({ locale, t }) => (
            <div key={locale} lang={locale}>
              <h1 className="text-2xl font-bold tracking-[-0.02em]">{t('title')}</h1>
              <a href={`/${locale}`} className={buttonVariants({ className: 'mt-4' })}>
                {t('home')}
              </a>
            </div>
          ))}
        </div>
      </body>
    </html>
  );
}
