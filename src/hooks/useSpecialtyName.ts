import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { slugOf } from '@/lib/utils/helpers';

type SpecialtyKey = Parameters<ReturnType<typeof useTranslations<'domain.specialty'>>>[0];

/** Specialties are saved by their Vietnamese name. One without a translation is shown as it is. */
export function useSpecialtyName() {
  const t = useTranslations('domain.specialty');

  return useCallback(
    (name?: string | null) => {
      const key = slugOf(name ?? '') as SpecialtyKey;
      return t.has(key) ? t(key) : (name ?? '');
    },
    [t],
  );
}
