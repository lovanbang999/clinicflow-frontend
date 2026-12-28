import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DoctorProfilePageContent } from '@/features/doctors/components/directory/DoctorProfilePageContent';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: 'doctors.profile' });

  return createPageMetadata({
    locale,
    path: `/doctors/${id}`,
    title: t('aboutDoctor'),
    description: t('notFoundDesc'),
    noIndex: true,
  });
}

export default function DoctorProfilePage() {
  return <DoctorProfilePageContent />;
}
