import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { RECORDED, recordedKey, type RecordedKey } from '@/features/lab/recorded-texts';

/** The fixed answers of the result forms, read in the language on screen. */
export function useRecordedTexts() {
  const t = useTranslations('emr.recorded');

  return useMemo(
    () => ({
      /** Free text stays as somebody wrote it. */
      show: (words: unknown): string => {
        const key = recordedKey(words);
        return key ? t(key) : String(words ?? '');
      },
      options: (...keys: RecordedKey[]) =>
        keys.map((key) => ({ label: t(key), value: RECORDED[key] })),
    }),
    [t],
  );
}
