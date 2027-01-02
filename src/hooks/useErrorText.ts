import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { errorTexts, fieldProblems, type ErrorText } from '@/lib/utils/error-helper';

type AnyKey = Parameters<ReturnType<typeof useTranslations<'errors'>>>[0];

/** Says in the language on screen what went wrong. Never shows the backend's own words. */
export function useErrorText() {
  const t = useTranslations('errors');

  return useMemo(() => {
    const say = ({ key, params }: ErrorText) =>
      t.has(key as AnyKey) ? t(key as AnyKey, params as never) : undefined;

    return {
      errorText: (error: unknown): string =>
        errorTexts(error).reduce<string | undefined>((found, text) => found ?? say(text), undefined) ?? '',
      /** One text per field, for forms. */
      fieldErrors: (error: unknown): Record<string, string> => {
        const found: Record<string, string> = {};
        for (const { field, text } of fieldProblems(error)) {
          found[field] ??= say(text) ?? t('VALIDATION.INVALID');
        }
        return found;
      },
    };
  }, [t]);
}
