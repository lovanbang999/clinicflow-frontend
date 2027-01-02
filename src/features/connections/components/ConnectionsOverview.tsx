'use client';

import { useTranslations } from 'next-intl';
import { ListTable } from '@/components/core/ListTable';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { DataState } from '@/components/core/DataState';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { connectionsApi, type ConnectionMode } from '../api/connections';
import { JobStatus, RetryButton } from './JobState';

const TONES = { NONE: 'secondary', SIMULATED: 'warn', REAL: 'done' } as const satisfies Record<
  ConnectionMode,
  string
>;

/** What the clinic is connected to, and what did not arrive there. */
export function ConnectionsOverview() {
  const t = useTranslations('connections');
  const format = useFormat();
  const board = useBoard(() => connectionsApi.overview());

  return (
    <DataState {...board} onRetry={board.reload}>
      {({ connections, problems }) => (
        <div className="grid gap-5">
          <Panel isFlush>
            <ListTable
              label={t('title')}
              rows={connections.map((one) => ({ ...one, id: one.name }))}
              columns={[
                {
                  key: 'name',
                  header: t('columns.system'),
                  className: '@max-2xl:basis-full',
                  cell: ({ name }) => (
                    <>
                      <span className="font-semibold">{t(`names.${name}`)}</span>
                      <span className="block text-sm text-muted-foreground">
                        {t(`texts.${name}`)}
                      </span>
                    </>
                  ),
                },
                {
                  key: 'mode',
                  header: t('columns.mode'),
                  cell: ({ mode }) => <Badge variant={TONES[mode]}>{t(`modes.${mode}`)}</Badge>,
                },
                {
                  key: 'counts',
                  header: t('columns.status'),
                  cell: ({ waiting, refused }) => (
                    <>
                      {t('waiting', { count: waiting })}
                      {refused > 0 && (
                        <span className="block font-semibold text-destructive">
                          {t('refused', { count: refused })}
                        </span>
                      )}
                    </>
                  ),
                },
                {
                  key: 'last',
                  header: t('columns.last'),
                  align: 'right',
                  cell: ({ lastDoneAt }) =>
                    lastDoneAt ? (
                      <>
                        {/* On a phone there is no heading to say so */}
                        <span className="@2xl:hidden">{t('last')} </span>
                        {format.dateTime(lastDoneAt)}
                      </>
                    ) : (
                      t('never')
                    ),
                },
              ]}
            />
          </Panel>
          {problems.length > 0 ? (
            <Panel isFlush title={t('attention')}>
              <ListTable
                label={t('attention')}
                rows={problems}
                columns={[
                  {
                    key: 'what',
                    header: t('columns.what'),
                    cell: ({ kind, label, createdAt }) => (
                      <>
                        <span className="font-semibold">{t(`kinds.${kind}`)}</span>
                        <span className="block text-sm text-muted-foreground">
                          {label}, {format.dateTime(createdAt)}
                        </span>
                      </>
                    ),
                  },
                  {
                    key: 'status',
                    header: t('columns.status'),
                    cell: (job) => <JobStatus job={job} />,
                  },
                  {
                    key: 'actions',
                    header: t('columns.actions'),
                    align: 'right',
                    isAction: true,
                    cell: (job) => (
                      <RetryButton job={job} label={job.label} onDone={board.reload} />
                    ),
                  },
                ]}
              />
            </Panel>
          ) : (
            <p className="text-muted-foreground">{t('allGood')}</p>
          )}
        </div>
      )}
    </DataState>
  );
}
