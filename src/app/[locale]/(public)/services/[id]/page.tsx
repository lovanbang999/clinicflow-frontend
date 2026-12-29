import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { ServiceDetailPageContent } from '@/features/services/components/catalog/ServiceDetailPageContent';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: Locale; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: 'services.detail' });

  return createPageMetadata({
    locale,
    path: `/services/${id}`,
    title: t('overview'),
    description: t('notFoundDesc'),
    noIndex: true,
  });
}

export default function ServiceDetailPage() {
  return (
    <div className="bg-surface text-foreground min-h-screen transition-colors duration-300 flex flex-col">
      <ServiceDetailPageContent />
    </div>
  );
}
