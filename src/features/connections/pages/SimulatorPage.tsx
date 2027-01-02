'use client';

import { useTranslations } from 'next-intl';
import { SelectField } from '@/components/core/fields';
import { ListTable } from '@/components/core/ListTable';
import { Panel } from '@/components/core/Panel';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { connectionsApi, MODES } from '../api/connections';

/** Lets the simulated systems be slow, fail or refuse. Only while developing. */
export default function SimulatorPage() {
  const t = useTranslations('connections.simulator');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const board = useBoard(() => connectionsApi.simulator());

  return (
    <main className="mx-auto min-h-dvh max-w-3xl bg-canvas px-4 py-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{t('title')}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-1 mb-6 text-muted-foreground">{t('text')}</p>
      <DataState {...board} onRetry={board.reload}>
        {({ modes, log }) => (
          <div className="grid gap-5">
            <Panel>
              <div className="grid gap-4 sm:grid-cols-2">
                {modes.map(({ service, mode }) => (
                  <SelectField
                    key={service}
                    label={t(`services.${service}`)}
                    hint={t(`hints.${mode}`)}
                    value={mode}
                    disabled={isBusy}
                    onValueChange={(next) =>
                      run(() => connectionsApi.setSimulator(service, next), {
                        then: () => void board.reload(),
                      })
                    }
                    options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
                  />
                ))}
              </div>
            </Panel>
            <Panel isFlush title={t('log')}>
              {log.length ? (
                <ListTable
                  label={t('log')}
                  rows={log.map((entry, index) => ({ ...entry, id: `${entry.at}-${index}` }))}
                  columns={[
                    { key: 'time', header: t('time'), cell: ({ at }) => format.dateTime(at) },
                    {
                      key: 'path',
                      header: t('request'),
                      cell: ({ path }) => <span className="break-all">{path}</span>,
                    },
                    {
                      key: 'status',
                      header: t('answer'),
                      align: 'right',
                      cell: ({ status }) => status,
                    },
                  ]}
                />
              ) : (
                <EmptyState title={t('none')} />
              )}
            </Panel>
          </div>
        )}
      </DataState>
    </main>
  );
}
