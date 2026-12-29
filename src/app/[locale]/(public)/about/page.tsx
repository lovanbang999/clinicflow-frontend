import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { AboutPageContent } from '@/features/landing/components/about/AboutPageContent';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'landing.about' });

  return createPageMetadata({
    locale,
    path: '/about',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default function AboutPage() {
  return <AboutPageContent />;
}
