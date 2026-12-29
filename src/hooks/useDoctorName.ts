import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { formatDoctorName } from '@/lib/utils/helpers';

/** Doctor's name with the title of the active locale, never twice. */
export function useDoctorName() {
  const t = useTranslations('common');

  return useCallback((name?: string | null) => formatDoctorName(name, t('doctorPrefix')), [t]);
}
