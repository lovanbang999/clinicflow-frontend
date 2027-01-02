'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { displaysApi, type Screen, type ScreenCode } from '../api/displays';

/** "1234 5678" is easier to type over on a remote control. */
const spaced = (code: string) => code.replace(/(\d{4})(?=\d)/g, '$1 ');

/** Televisions in the waiting room: add one, give it a code, or take it off. */
export function ScreensDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations('reception.screens');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [name, setName] = useState('');
  const [given, setGiven] = useState<ScreenCode | null>(null);
  const [removed, setRemoved] = useState<Screen[] | null>(null);
  const loaded = useApiData<Screen[] | null>(displaysApi.list, null);
  const screens = removed ?? given?.screens ?? loaded.data;

  const show = (code: ScreenCode) => {
    setGiven(code);
    setRemoved(null);
    setName('');
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('title')}
      description={t('text')}
      submitLabel={t('add')}
      isBusy={isBusy}
      blocked={!name.trim() && t('needName')}
      onSubmit={() => void run(() => displaysApi.add(name.trim()), { then: show })}
    >
      {given && (
        <Notice title={t('code', { code: spaced(given.code) })}>
          {t('codeText', { address: `${window.location.host}/display`, minutes: given.minutes })}
        </Notice>
      )}
      <DataState
        {...loaded}
        data={screens}
        onRetry={loaded.refetch}
        empty={<p className="text-muted-foreground">{t('none')}</p>}
      >
        {(rows) => (
          <ul className="divide-y divide-border">
            {rows.map(({ id, name: screen, lastSeenAt }) => (
              <li key={id} className="flex flex-wrap items-center gap-2 py-3">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-semibold">{screen}</p>
                  <p className="text-sm text-muted-foreground">
                    {lastSeenAt
                      ? t('seen', { time: format.dateTime(lastSeenAt) })
                      : t('neverOpened')}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  aria-label={t('newCodeFor', { name: screen })}
                  onClick={() => void run(() => displaysApi.newCode(id), { then: show })}
                >
                  {t('newCode')}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={isBusy}
                  aria-label={t('removeName', { name: screen })}
                  onClick={() =>
                    void run(() => displaysApi.remove(id), { done: t('removed'), then: setRemoved })
                  }
                >
                  {t('remove')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DataState>
      <TextField
        label={t('name')}
        hint={t('nameHint')}
        value={name}
        onValueChange={setName}
        maxLength={60}
      />
    </FormDialog>
  );
}
