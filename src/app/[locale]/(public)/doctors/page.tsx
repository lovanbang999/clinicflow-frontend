import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { loadDoctors, loadPractitioners } from '@/features/public-site/api/site';
import { DoctorsPage } from '@/features/public-site/pages/DoctorsPage';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site' });
  return createPageMetadata({ locale, path: '/doctors', title: t('nav.doctors'), description: t('meta.doctors') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const [doctors, practitioners] = await Promise.all([loadDoctors(locale), loadPractitioners(locale)]);
  return <DoctorsPage doctors={doctors} practitioners={practitioners} />;
}
