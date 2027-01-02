'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Button } from '@/components/core/Button';
import { categoriesApi } from '@/features/services/api/categories';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { slugOf } from '@/lib/utils/helpers';
import { officialText } from '../api/translations';
import { useCatalogueTexts } from '../hooks/useCatalogueTexts';
import { TranslationFields } from './TranslationFields';

const NEW_GROUP = 'NEW';

/** The groups that services are listed under: add one, rename it, or remove one nobody uses. */
export function GroupsDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const t = useTranslations('catalog.groups');
  const { run, isBusy } = useAction();
  const texts = useCatalogueTexts('category');
  const { data: groups } = useApiData(
    async () => (await categoriesApi.getAll({ limit: 100 })).items,
    [],
    [],
  );
  const [id, setId] = useState(NEW_GROUP);
  const [name, setName] = useState('');
  const isNew = id === NEW_GROUP;

  const choose = (next: string) => {
    const group = groups.find((one) => one.id === next);
    setId(next);
    setName(group ? officialText(group, 'name') : '');
    texts.load(group);
  };

  const save = async () => {
    const saved = await (isNew
      ? categoriesApi.create({ code: slugOf(name).toUpperCase(), name: name.trim() })
      : categoriesApi.update(id, { name: name.trim() }));
    await texts.save(saved.id);
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      submitLabel={t(isNew ? 'add' : 'save')}
      isBusy={isBusy}
      blocked={name.trim().length < 2 && t('nameShort')}
      onSubmit={() => run(save, { done: t(isNew ? 'added' : 'saved'), then: onDone })}
      extra={
        !isNew && (
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() =>
              run(() => categoriesApi.delete(id), { done: t('removed'), then: onDone })
            }
          >
            {t('remove')}
          </Button>
        )
      }
    >
      <SelectField
        label={t('which')}
        value={id}
        onValueChange={choose}
        options={[
          { value: NEW_GROUP, label: t('new') },
          ...groups.map((group) => ({ value: group.id, label: group.name })),
        ]}
      />
      <TextField label={t('name')} value={name} onValueChange={setName} maxLength={100} />
      <TranslationFields texts={texts} fields={[{ name: 'name', label: t('name') }]} />
    </FormDialog>
  );
}
