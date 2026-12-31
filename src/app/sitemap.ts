import type { MetadataRoute } from 'next';
import { loadServices } from '@/features/public-site/api/site';
import { LANGUAGES } from '@/i18n/routing';
import { publicData } from '@/lib/api/public-data';
import { alternateUrls, canBeIndexed, getAbsoluteUrl, PUBLIC_ROUTES } from '@/lib/seo/site';

/** The doctors and services change while the site runs. */
export const revalidate = 3600;

/** One entry per page and language, each naming the same page in the others. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!canBeIndexed()) return [];
  const [services, doctors] = await Promise.all([
    loadServices(LANGUAGES[0]),
    publicData<{ users: { id: string }[] }>('/users/public/doctors?limit=100', LANGUAGES[0]),
  ]);
  const paths = [
    ...PUBLIC_ROUTES,
    ...(services ?? []).map(({ id }) => `/services/${id}`),
    ...(doctors?.users ?? []).map(({ id }) => `/doctors/${id}`),
  ];
  return paths.flatMap((path) =>
    LANGUAGES.map((locale) => ({
      url: getAbsoluteUrl(locale, path)!,
      alternates: { languages: alternateUrls(path) },
    })),
  );
}
