import { useCallback } from 'react';
import { useLocale } from 'next-intl';
import { formatLocaleCurrency } from '@/lib/utils/formatters';

/** VND formatter bound to the active UI locale. */
export function useLocaleCurrency() {
  const locale = useLocale();

  return useCallback((amount: number | string) => formatLocaleCurrency(amount, locale), [locale]);
}
