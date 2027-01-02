import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { loadClinic, loadDoctors, loadServices } from '@/features/public-site/api/site';
import { HomePage } from '@/features/public-site/pages/HomePage';
import { clinicJsonLd, webSiteJsonLd } from '@/lib/seo/json-ld';
import { createPageMetadata } from '@/lib/seo/metadata';
import { BRAND_NAME } from '@/lib/seo/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site.meta' });
  return createPageMetadata({ locale, path: '/', title: BRAND_NAME, description: t('home') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const [clinic, services, doctors] = await Promise.all([
    loadClinic(locale),
    loadServices(locale),
    loadDoctors(locale),
  ]);
  return (
    <>
      <JsonLd data={webSiteJsonLd(locale)} />
      {clinic && <JsonLd data={clinicJsonLd(locale, clinic)} />}
      <HomePage clinic={clinic} services={services} doctors={doctors} />
    </>
  );
}
