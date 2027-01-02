import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { loadClinic, loadDoctors } from '@/features/public-site/api/site';
import { AboutPage } from '@/features/public-site/pages/AboutPage';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site' });
  return createPageMetadata({ locale, path: '/about', title: t('nav.about'), description: t('meta.about') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const [clinic, doctors] = await Promise.all([loadClinic(locale), loadDoctors(locale)]);
  return <AboutPage clinic={clinic} doctors={doctors} />;
}
