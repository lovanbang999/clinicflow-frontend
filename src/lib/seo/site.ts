import { LANGUAGES, routing } from '@/i18n/routing';

export const BRAND_NAME = 'Seedwell Clinic';
/** For tight spaces such as app icons and printed labels. */
export const BRAND_SHORT_NAME = 'Seedwell';
export const SITE_THEME_COLOR = '#0b766c';

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/services',
  '/doctors',
  '/privacy',
  '/booking-rules',
  '/terms',
] as const;

export const PRIVATE_ROUTE_PREFIXES = [
  '/login',
  '/forgot-password',
  '/change-password',
  '/admin',
  '/doctor',
  '/receptionist',
  '/patient',
  '/technician',
  '/staff',
  '/display',
  '/dev',
] as const;

export type AppLocale = (typeof routing.locales)[number];

function normalizeSiteUrl(value?: string): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.origin;
  } catch {
    return undefined;
  }
}

export function getSiteUrl(): string | undefined {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
    ?? normalizeSiteUrl(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
}

export function getLocalizedPath(locale: string, path: string): string {
  const normalizedPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${normalizedPath}`;
}

export function getAbsoluteUrl(locale: string, path: string): string | undefined {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return undefined;

  return `${siteUrl}${getLocalizedPath(locale, path)}`;
}

/**
 * This is a learning project, not a clinic, so search engines stay out unless
 * somebody decides otherwise when the site is built.
 */
export const canBeIndexed = () => process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true' && !!getSiteUrl();

/** The same page in every language, and the one for people whose language is missing. */
export const alternateUrls = (path: string): Record<string, string> =>
  Object.fromEntries(
    [...LANGUAGES.map((locale) => [locale, locale]), ['x-default', routing.defaultLocale]].map(([key, locale]) => [
      key,
      getAbsoluteUrl(locale, path) ?? getLocalizedPath(locale, path),
    ]),
  );

export function getPrivateRobotsPaths(): string[] {
  return routing.locales.flatMap((locale) =>
    PRIVATE_ROUTE_PREFIXES.map((prefix) => getLocalizedPath(locale, prefix)),
  );
}
