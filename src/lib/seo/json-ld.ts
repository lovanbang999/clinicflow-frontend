import { BRAND_NAME, getAbsoluteUrl } from '@/lib/seo/site';

export type JsonLdObject = Record<string, unknown>;

export function createWebSiteJsonLd(locale: string): JsonLdObject | undefined {
  const url = getAbsoluteUrl(locale, '/');
  if (!url) return undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_NAME,
    url,
    inLanguage: locale,
  };
}
