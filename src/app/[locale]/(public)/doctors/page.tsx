import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { DoctorsPageContent } from '@/features/doctors/components/directory/DoctorsPageContent';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'doctors.page' });

  return createPageMetadata({
    locale,
    path: '/doctors',
    title: `${t('meetOur')}${t('specialists')}`,
    description: t('subtitle'),
  });
}

type DoctorsPageProps = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{
    serviceId?: string;
    query?: string;
    date?: string;
  }>;
};

export default async function DoctorsPage({ searchParams }: DoctorsPageProps) {
  const resolvedSearchParams = await searchParams;
  return <DoctorsPageContent initialSearchParams={resolvedSearchParams} />;
}
