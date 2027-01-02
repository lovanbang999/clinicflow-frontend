import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { loadServices } from '@/features/public-site/api/site';
import { SubPage } from '@/features/public-site/components/layout';
import { Unavailable } from '@/features/public-site/components/Unavailable';
import { ServicePage } from '@/features/public-site/pages/ServicePage';
import { createFormats } from '@/lib/format';
import { breadcrumbJsonLd, serviceJsonLd } from '@/lib/seo/json-ld';
import { createPageMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const [t, services] = await Promise.all([getTranslations({ locale, namespace: 'site' }), loadServices(locale)]);
  const service = services?.find((each) => each.id === id);
  if (!service) return { title: t(services ? 'notFound.title' : 'nav.services') };
  const price = createFormats(locale).money(service.price);
  return createPageMetadata({
    locale,
    path: `/services/${id}`,
    title: service.name,
    description: t('meta.service', { name: service.name, price }),
  });
}

export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  const [t, services] = await Promise.all([getTranslations({ locale, namespace: 'site.nav' }), loadServices(locale)]);
  if (!services) {
    return (
      <SubPage>
        <Unavailable />
      </SubPage>
    );
  }
  const service = services.find((each) => each.id === id);
  if (!service) notFound();
  return (
    <>
      <JsonLd data={serviceJsonLd(locale, { ...service, price: Number(service.price) })} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t('services'), path: '/services' },
          { name: service.name, path: `/services/${id}` },
        ])}
      />
      <ServicePage service={service} services={services} />
    </>
  );
}
