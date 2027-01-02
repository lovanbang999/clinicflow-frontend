'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { XIcon } from '@phosphor-icons/react';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { DiseasePicker } from '@/features/medical-records/components/DiseasePicker';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { safetyApi, type DiseaseBoard } from '../api/safety';

type Disease = { code: string; name: string };

function SignListDialog({
  start,
  onClose,
  onDone,
}: {
  start: Disease[];
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('diseases.list');
  const { run, isBusy } = useAction();
  const [chosen, setChosen] = useState(start);
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      submitLabel={t('sign')}
      isBusy={isBusy}
      blocked={!chosen.length && t('choose')}
      onSubmit={() =>
        run(() => safetyApi.signDiseases(chosen.map(({ code }) => code)), {
          done: t('done'),
          then: onDone,
        })
      }
    >
      <DiseasePicker
        label={t('search')}
        onPick={(disease) =>
          setChosen((all) =>
            all.some(({ code }) => code === disease.code) ? all : [disease, ...all],
          )
        }
      />
      <div>
        <p className="mb-2 text-sm text-muted-foreground">
          {t('chosen', { count: chosen.length })}
        </p>
        <ul className="max-h-[45vh] divide-y divide-border overflow-y-auto rounded-2xl bg-muted px-4">
          {chosen.map(({ code, name }) => (
            <li key={code} className="flex min-h-11 items-center gap-3 py-1.5">
              <span className="w-14 shrink-0 text-muted-foreground tabular-nums">{code}</span>
              <span className="min-w-0 flex-1">{name}</span>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={t('remove', { name })}
                onClick={() => setChosen((all) => all.filter((one) => one.code !== code))}
              >
                <Icon icon={XIcon} size={16} />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </FormDialog>
  );
}

interface DiseaseListProps {
  list: DiseaseBoard['list'];
  maySign: boolean;
  onDone: () => void;
}

/** Which diagnoses count. The clinical lead answers for it with a signature. */
export function DiseaseList({ list, maySign, onDone }: DiseaseListProps) {
  const t = useTranslations('diseases');
  const format = useFormat();
  const [isEditing, setIsEditing] = useState(false);
  const active = list.diseases.filter(({ isActive }) => isActive);
  const columns: Column<Disease & { id: string }>[] = [
    {
      key: 'code',
      header: t('columns.code'),
      className: 'w-28 text-muted-foreground',
      cell: ({ code }) => code,
    },
    {
      key: 'name',
      header: t('columns.disease'),
      className: '@max-2xl:basis-3/4',
      cell: ({ name }) => name,
    },
  ];
  const edit = maySign && (
    <Button variant={list.signedAt ? 'on-tint' : 'default'} onClick={() => setIsEditing(true)}>
      {t('list.edit')}
    </Button>
  );
  return (
    <>
      {list.signedAt ? (
        <Notice
          tone="info"
          title={t('list.signed', {
            name: list.signedBy ?? '',
            time: format.dateTime(list.signedAt),
          })}
          action={edit}
        />
      ) : (
        <Notice tone="warn" title={t('list.waiting')} action={edit}>
          {t('list.waitingText')}
        </Notice>
      )}
      <Panel isFlush>
        {active.length ? (
          <ListTable
            label={t('tabs.list')}
            columns={columns}
            rows={active.map((one) => ({ ...one, id: one.code }))}
          />
        ) : (
          <EmptyState title={t('list.none')} />
        )}
      </Panel>
      {isEditing && (
        <SignListDialog
          start={active}
          onClose={() => setIsEditing(false)}
          onDone={() => {
            setIsEditing(false);
            onDone();
          }}
        />
      )}
    </>
  );
}
