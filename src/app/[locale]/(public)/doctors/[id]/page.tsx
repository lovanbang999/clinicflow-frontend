import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { loadDoctors, type PublicDoctor } from '@/features/public-site/api/site';
import { SubPage } from '@/features/public-site/components/layout';
import { Unavailable } from '@/features/public-site/components/Unavailable';
import { DoctorPage } from '@/features/public-site/pages/DoctorPage';
import { breadcrumbJsonLd, doctorJsonLd } from '@/lib/seo/json-ld';
import { createPageMetadata } from '@/lib/seo/metadata';
import { formatDoctorName, slugOf } from '@/lib/utils/helpers';

type Props = { params: Promise<{ locale: Locale; id: string }> };

/** The name and the specialties in the language of the page. */
async function describe(locale: Locale, { fullName, specialties }: PublicDoctor) {
  const [t, tSpecialty] = await Promise.all([
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'domain.specialty' }),
  ]);
  return {
    name: formatDoctorName(fullName, t('doctorPrefix')),
    specialties: specialties.map((name) => {
      const key = slugOf(name) as Parameters<typeof tSpecialty>[0];
      return tSpecialty.has(key) ? tSpecialty(key) : name;
    }),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const [t, doctors] = await Promise.all([getTranslations({ locale, namespace: 'site' }), loadDoctors(locale)]);
  const doctor = doctors?.find((each) => each.id === id);
  if (!doctor) return { title: t(doctors ? 'notFound.title' : 'nav.doctors') };
  const { name, specialties } = await describe(locale, doctor);
  return createPageMetadata({
    locale,
    path: `/doctors/${id}`,
    title: name,
    description: t('meta.doctor', { name, specialties: specialties.join(', ') }),
  });
}

export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  const [t, doctors] = await Promise.all([getTranslations({ locale, namespace: 'site.nav' }), loadDoctors(locale)]);
  if (!doctors) {
    return (
      <SubPage>
        <Unavailable />
      </SubPage>
    );
  }
  const doctor = doctors.find((each) => each.id === id);
  if (!doctor) notFound();
  const { name, specialties } = await describe(locale, doctor);
  return (
    <>
      <JsonLd data={doctorJsonLd(locale, { id, fullName: name, specialties })} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t('doctors'), path: '/doctors' },
          { name, path: `/doctors/${id}` },
        ])}
      />
      <DoctorPage doctor={doctor} />
    </>
  );
}
