'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CountTabs } from '@/components/core/CountTabs';
import { ListTable, type Column } from '@/components/core/ListTable';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, Person, PriorityBadge } from '@/components/clinic/Person';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { WaitTime } from '@/components/clinic/WaitTime';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useBoard } from '@/hooks/useBoard';
import { minutesSince, useNow } from '@/hooks/useNow';
import type { BoardVisit, Vitals } from '@/types';
import { boardsApi } from '../api/boards';
import { visitsApi } from '../api/visits';
import { VitalsDialog } from '../components/VitalsDialog';

type Tab = 'todo' | 'done';

const isMeasured = (vitals: Vitals | null) =>
  !!vitals && (!!vitals.heartRate || !!vitals.temperature);

export default function VitalsPage() {
  const t = useTranslations('vitalsDesk');
  const tCare = useTranslations('care');
  const now = useNow();
  const [tab, setTab] = useState<Tab>('todo');
  const [measuring, setMeasuring] = useState<BoardVisit | null>(null);
  const board = useBoard(async () => {
    const [visits, config] = await Promise.all([boardsApi.day(), visitsApi.flowConfig()]);
    return { visits, config };
  });

  const visits = board.data?.visits.filter(({ status }) => status === 'OPEN') ?? [];
  const lists: Record<Tab, BoardVisit[]> = {
    todo: visits
      .filter(({ station }) => station === 'WAITING_VITALS')
      .sort(
        (a, b) =>
          Number(b.urgent) - Number(a.urgent) ||
          Number(!!b.priorityReason) - Number(!!a.priorityReason) ||
          a.stationSince.localeCompare(b.stationSince),
      ),
    done: visits.filter(
      ({ station, vitals }) => station !== 'WAITING_VITALS' && isMeasured(vitals),
    ),
  };
  const isOn = board.data?.config.vitals ?? true;

  const columns: Column<BoardVisit>[] = [
    {
      key: 'number',
      header: tCare('columns.number'),
      className: 'font-semibold',
      cell: ({ code }) => code.split('-').at(-1),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: (visit) => (
        <Person patient={visit.patientProfile}>
          <PriorityBadge {...visit} />
          {visit.owes && <Badge variant="warn">{t('unpaid')}</Badge>}
        </Person>
      ),
    },
    {
      key: 'reason',
      header: tCare('columns.reason'),
      className: '@max-2xl:hidden',
      cell: ({ booking, patientNotes }) => booking?.patientNotes ?? patientNotes,
    },
    {
      key: 'state',
      header: tCare(tab === 'todo' ? 'columns.waited' : 'allergy.title'),
      cell: ({ stationSince, patientProfile }) =>
        tab === 'todo' ? (
          <WaitTime minutes={minutesSince(stationSince, now)} />
        ) : (
          <AllergyBadge allergies={allergiesOf(patientProfile)} />
        ),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (visit) =>
        visit.signedAt ? (
          <Badge>{t('signed')}</Badge>
        ) : (
          <Button
            size="sm"
            variant={tab === 'todo' ? 'default' : 'secondary'}
            onClick={() => setMeasuring(visit)}
          >
            {tab === 'todo' ? t('measure') : tCare('edit')}
          </Button>
        ),
    },
  ];

  return (
    <StaffPage title={t('title')} subtitle={t(isOn ? 'subtitle' : 'off')}>
      <CountTabs
        label={t('title')}
        value={tab}
        onValueChange={setTab}
        tabs={(['todo', 'done'] as const).map((value) => ({
          value,
          label: t(`tabs.${value}`),
          count: lists[value].length,
        }))}
      >
        <Panel isFlush>
          <DataState {...board} onRetry={board.reload}>
            {() =>
              lists[tab].length ? (
                <ListTable label={t(`tabs.${tab}`)} columns={columns} rows={lists[tab]} />
              ) : (
                <EmptyState title={t(`none.${tab}`)} />
              )
            }
          </DataState>
        </Panel>
      </CountTabs>
      {measuring && (
        <VitalsDialog
          visit={measuring}
          onClose={() => setMeasuring(null)}
          onSaved={() => {
            setMeasuring(null);
            void board.reload();
          }}
        />
      )}
    </StaffPage>
  );
}
