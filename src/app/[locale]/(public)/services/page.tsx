import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { loadDoctors, loadServices } from '@/features/public-site/api/site';
import { ServicesPage } from '@/features/public-site/pages/ServicesPage';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site' });
  return createPageMetadata({ locale, path: '/services', title: t('nav.services'), description: t('meta.services') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const [services, doctors] = await Promise.all([loadServices(locale), loadDoctors(locale)]);
  return <ServicesPage services={services} doctors={doctors} />;
}
