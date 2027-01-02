'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Notice } from '@/components/core/Notice';
import { TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { translationsApi, type CatalogueType } from '@/features/catalogue/api/translations';
import { useApiData } from '@/hooks/useApiData';
import { useErrorText } from '@/hooks/useErrorText';
import { languageName } from '@/lib/utils/language-name';

interface MissingTranslationsProps {
  types: CatalogueType[];
  /** After saving, so that the page behind shows the new names. */
  onSaved?: () => void;
}

/** Says which entries nobody has translated, and takes the translations on the spot. */
export function MissingTranslations({ types, onSaved }: MissingTranslationsProps) {
  const t = useTranslations('ui.translations');
  const locale = useLocale();
  const { errorText } = useErrorText();
  const { data, refetch } = useApiData(translationsApi.missing, []);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [texts, setTexts] = useState<Record<string, string>>({});

  const missing = data.filter(({ type }) => types.includes(type));
  if (missing.length === 0) return null;

  const keyOf = (entry: (typeof missing)[number]) => `${entry.locale}-${entry.id}`;
  const written = missing.filter((entry) => texts[keyOf(entry)]?.trim());

  const save = async () => {
    setIsSaving(true);
    try {
      await Promise.all(
        written.map((entry) => {
          const field = entry.type === 'doctor' ? 'bio' : 'name';
          const text = texts[keyOf(entry)].trim();
          return translationsApi.save(entry.type, entry.id, entry.locale, { [field]: text });
        }),
      );
      setIsOpen(false);
      setTexts({});
      onSaved?.();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setIsSaving(false);
      void refetch();
    }
  };

  return (
    <>
      <Notice
        tone="warn"
        title={t('missing', { count: missing.length })}
        action={
          <Button variant="on-tint" size="sm" onClick={() => setIsOpen(true)}>
            {t('open')}
          </Button>
        }
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('hint')}</DialogDescription>
          </DialogHeader>
          <div className="max-h-[55vh] space-y-4 overflow-y-auto py-1">
            {missing.map((entry) => {
              const key = keyOf(entry);
              return (
                <TextField
                  key={key}
                  label={entry.name}
                  hint={`${t(`types.${entry.type}`)}, ${languageName(entry.locale, locale)}`}
                  lang={entry.locale}
                  rows={entry.type === 'doctor' ? 3 : undefined}
                  value={texts[key] ?? ''}
                  onValueChange={(text) => setTexts((all) => ({ ...all, [key]: text }))}
                />
              );
            })}
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={isSaving || written.length === 0}>
              {t('save', { count: written.length })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
