import { useTranslations } from 'next-intl';
import { groupOf, type PublicService } from '../api/site';

/** What to know before coming, in a few words. */
export function usePreparation() {
  const t = useTranslations('site.services');
  return (service: PublicService) => {
    if (groupOf(service) === 'procedure') return t('ordered');
    if (!service.bookableOnline) return t('doctorFirst');
    return service.fastingHours ? t('fast', { hours: service.fastingHours }) : t('noFast');
  };
}
