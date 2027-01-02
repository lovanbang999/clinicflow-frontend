'use client';

import { NextIntlClientProvider, type Locale } from 'next-intl';
import { withBrand } from '@/i18n/brand';
import type { AppMessages } from '@/i18n/messages';
import { PSEUDO_LOCALE } from '@/i18n/routing';
import { CLINIC_TIMEZONE } from '@/lib/utils/clinic-date';

export interface PaperTexts {
  language: Locale;
  messages: Partial<AppMessages>;
}

/** Loads what a medical paper needs in a language that may not be the one on screen. */
export async function loadPaperTexts(language: Locale): Promise<PaperTexts> {
  const folder = language === PSEUDO_LOCALE ? 'en' : language;
  const [common, ui, domain, emr, safety] = await Promise.all([
    import(`../../../messages/${folder}/common.json`),
    import(`../../../messages/${folder}/ui.json`),
    import(`../../../messages/${folder}/domain.json`),
    import(`../../../messages/${folder}/emr/index.json`),
    import(`../../../messages/${folder}/staff/safety.json`),
  ]);
  const messages = withBrand({
    common: common.default,
    ui: ui.default,
    domain: domain.default,
    emr: emr.default,
    safety: safety.default,
  }) as Partial<AppMessages>;
  return { language, messages };
}

export function PaperLanguage({ texts, children }: { texts: PaperTexts; children: React.ReactNode }) {
  return (
    <NextIntlClientProvider
      locale={texts.language}
      messages={texts.messages}
      timeZone={CLINIC_TIMEZONE}
    >
      {children}
    </NextIntlClientProvider>
  );
}
