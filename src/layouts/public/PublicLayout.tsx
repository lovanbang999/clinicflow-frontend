import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { LearningNotice } from '@/components/shared/LearningNotice';
import { loadClinic } from '@/features/public-site/api/site';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { PublicFooter } from './PublicFooter';
import { PublicHeader } from './PublicHeader';

interface PublicLayoutProps {
  children: React.ReactNode;
  locale: Locale;
}

/** The frame of every page a visitor can open without signing in. */
export async function PublicLayout({ children, locale }: PublicLayoutProps) {
  const [t, clinic] = await Promise.all([getTranslations({ locale, namespace: 'site.nav' }), loadClinic(locale)]);
  return (
    <ScopedMessages scope="public">
      <div className="flex min-h-dvh flex-col bg-surface dark:bg-canvas">
        <a
          href="#main"
          className="focus-ring sr-only z-50 rounded-lg bg-card px-4.5 py-2.5 font-medium focus:not-sr-only focus:absolute focus:top-2 focus:left-4"
        >
          {t('skip')}
        </a>
        <LearningNotice />
        <PublicHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <PublicFooter clinic={clinic} />
      </div>
    </ScopedMessages>
  );
}
