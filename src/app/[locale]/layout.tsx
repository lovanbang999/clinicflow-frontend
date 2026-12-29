import '../globals.css';
import type { Metadata, Viewport } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { SessionProvider } from '@/features/auth/components/SessionProvider';
import { routing } from '@/i18n/routing';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { createRootMetadata } from '@/lib/seo/metadata';
import { SITE_THEME_COLOR } from '@/lib/seo/site';
import { fontVariables } from '@/styles/fonts';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'common.metadata' });
  return createRootMetadata(locale, t('title'), t('description'));
}

export const viewport: Viewport = {
  themeColor: SITE_THEME_COLOR,
  colorScheme: 'light dark',
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <body>
        <ScopedMessages scope="base">
          <ThemeProvider>
            <SessionProvider>{children}</SessionProvider>
            <Toaster />
          </ThemeProvider>
        </ScopedMessages>
      </body>
    </html>
  );
}
