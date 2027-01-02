'use client';

import { useLocale, useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { OTHER_LANGUAGES, type CatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { languageName } from '@/lib/utils/language-name';

interface TranslationFieldsProps {
  texts: CatalogueTexts;
  /** The same labels as the Vietnamese fields above them. */
  fields: { name: string; label: string; isLong?: boolean }[];
}

/** One group of fields per language. A text left empty is shown in Vietnamese. */
export function TranslationFields({ texts, fields }: TranslationFieldsProps) {
  const t = useTranslations('ui.translations');
  const locale = useLocale();

  return OTHER_LANGUAGES.map((language) => (
    <fieldset key={language} className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <legend className="sr-only">{languageName(language, locale)}</legend>
      <div>
        <p className="text-sm font-semibold text-foreground">{languageName(language, locale)}</p>
        <p className="text-xs text-muted-foreground">{t('hint')}</p>
      </div>
      {fields.map(({ name, label, isLong }) => (
        <TextField
          key={name}
          label={label}
          lang={language}
          rows={isLong ? 2 : undefined}
          value={texts.values[language]?.[name] ?? ''}
          onValueChange={(text) => texts.set(language, name, text)}
        />
      ))}
    </fieldset>
  ));
}
