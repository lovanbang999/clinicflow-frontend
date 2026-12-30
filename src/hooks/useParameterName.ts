import { useLocale } from 'next-intl';
import { routing } from '@/i18n/routing';

/** The name of a measured value, in the language of the screen where there is one. */
export function useParameterName() {
  const locale = useLocale();
  return ({ name, nameEn }: { name: string; nameEn?: string | null }) =>
    locale === routing.defaultLocale ? name : nameEn || name;
}
