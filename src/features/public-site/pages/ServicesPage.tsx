import { useTranslations } from 'next-intl';
import type { PublicDoctor, PublicService } from '../api/site';
import { PageTitle, SubPage } from '../components/layout';
import { PriceList } from '../components/PriceList';
import { Unavailable } from '../components/Unavailable';

/** All prices, which a clinic has to show. */
export function ServicesPage({
  services,
  doctors,
}: {
  services: PublicService[] | null;
  doctors: PublicDoctor[] | null;
}) {
  const t = useTranslations('site.services');
  return (
    <SubPage>
      <PageTitle title={t('title')}>{t('subtitle')}</PageTitle>
      {/* Half a price list would look like all of it */}
      {services && doctors ? <PriceList services={services} doctors={doctors} /> : <Unavailable />}
    </SubPage>
  );
}
