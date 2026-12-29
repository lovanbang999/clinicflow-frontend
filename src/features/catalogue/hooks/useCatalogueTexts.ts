import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  translationsApi,
  type CatalogueType,
  type WithTranslations,
} from '@/features/catalogue/api/translations';
import { useErrorText } from '@/hooks/useErrorText';
import { LANGUAGES, routing } from '@/i18n/routing';

export type TextsByLanguage = Record<string, Record<string, string>>;

export const OTHER_LANGUAGES = LANGUAGES.filter((language) => language !== routing.defaultLocale);

const filled = (texts: Record<string, string> = {}) =>
  Object.fromEntries(Object.entries(texts).map(([field, text]) => [field, text.trim()]));

/**
 * The texts of one catalogue entry in every language besides Vietnamese, which
 * belongs to the entry itself. Load them when the form opens and save them
 * after the entry, which has no id before.
 */
export function useCatalogueTexts(type: CatalogueType) {
  const t = useTranslations('ui.translations');
  const { errorText } = useErrorText();
  const [saved, setSaved] = useState<TextsByLanguage>({});
  const [values, setValues] = useState<TextsByLanguage>({});

  const load = useCallback((entry: Partial<WithTranslations> | null | undefined) => {
    const texts: TextsByLanguage = {};
    for (const language of OTHER_LANGUAGES) {
      const own = Object.entries(entry?.translations?.[language] ?? {});
      texts[language] = Object.fromEntries(own.map(([field, text]) => [field, text ?? '']));
    }
    setSaved(texts);
    setValues(texts);
  }, []);

  const set = (language: string, field: string, text: string) =>
    setValues((all) => ({ ...all, [language]: { ...all[language], [field]: text } }));

  /** Never throws: the entry itself is saved, and what is missing stays on the list of missing texts. */
  const save = async (id: string) => {
    const changed = OTHER_LANGUAGES.filter(
      (language) =>
        JSON.stringify(filled(values[language])) !== JSON.stringify(filled(saved[language])),
    );
    try {
      await Promise.all(
            changed.map((language) => translationsApi.save(type, id, language, filled(values[language]))),
      );
    } catch (error) {
      toast.error(t('notSaved'), { description: errorText(error) });
    }
  };

  return { values, load, set, save };
}

export type CatalogueTexts = ReturnType<typeof useCatalogueTexts>;
