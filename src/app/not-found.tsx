import './globals.css';
import { getTranslations } from 'next-intl/server';
import { LANGUAGES, routing } from '@/i18n/routing';
import { fontVariables } from '@/styles/fonts';

/** For addresses without a language: says it in every language there is. */
export default async function NotFound() {
  const pages = await Promise.all(
    LANGUAGES.map(async (locale) => ({
      locale,
      t: await getTranslations({ locale, namespace: 'ui.notFound' }),
    })),
  );
  return (
    <html lang={routing.defaultLocale} className={fontVariables}>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6 text-center">
        {pages.map(({ locale, t }) => (
          <div key={locale} lang={locale}>
            <h1 className="text-2xl font-bold">{t('title')}</h1>
            <p className="mt-1 text-muted-foreground">{t('description')}</p>
            <a href={`/${locale}`} className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">
              {t('home')}
            </a>
          </div>
        ))}
      </body>
    </html>
  );
}
