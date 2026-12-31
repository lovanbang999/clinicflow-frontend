import { defineRouting } from 'next-intl/routing';

/** English, 40% longer and with accents. Shows cramped layouts and text nobody translated. */
export const PSEUDO_LOCALE = 'en-XA';

/**
 * The only list of languages. To add one: its files in `messages/<locale>/`,
 * and its code here.
 */
export const LANGUAGES = ['vi', 'en'] as const;

type AppLocale = (typeof LANGUAGES)[number] | typeof PSEUDO_LOCALE;

const locales: readonly AppLocale[] =
  process.env.NODE_ENV === 'development' ? [...LANGUAGES, PSEUDO_LOCALE] : LANGUAGES;

export const routing = defineRouting({
  locales,
  defaultLocale: 'vi',
  // Visitors start in Vietnamese and choose for themselves
  localeDetection: false,
  // Written once, in the metadata of each page: see lib/seo/metadata.ts
  alternateLinks: false,
});
