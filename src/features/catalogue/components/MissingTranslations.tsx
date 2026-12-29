'use client';

import { useState } from 'react';
import { TranslateIcon } from '@phosphor-icons/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-warn-soft px-4 py-3">
        <TranslateIcon size={20} aria-hidden className="text-warn" />
        <p className="min-w-0 flex-1 text-sm text-foreground">
          {t('missing', { count: missing.length })}
        </p>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
          {t('open')}
        </Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('hint')}</DialogDescription>
          </DialogHeader>
          <div className="max-h-[55vh] space-y-4 overflow-y-auto py-1">
            {missing.map((entry) => {
              const key = keyOf(entry);
              const Field = entry.type === 'doctor' ? Textarea : Input;
              return (
                <div key={key} className="space-y-1.5">
                  <Label htmlFor={key}>
                    {entry.name}
                    <span className="font-normal text-muted-foreground">
                      {t(`types.${entry.type}`)}, {languageName(entry.locale, locale)}
                    </span>
                  </Label>
                  <Field
                    id={key}
                    lang={entry.locale}
                    value={texts[key] ?? ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                      setTexts((all) => ({ ...all, [key]: e.target.value }))
                    }
                  />
                </div>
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
