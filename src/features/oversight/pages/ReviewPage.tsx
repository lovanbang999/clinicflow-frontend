'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CountTabs } from '@/components/core/CountTabs';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useBoard } from '@/hooks/useBoard';
import { oversightApi } from '../api/oversight';
import { AlarmLimits } from '../components/AlarmLimits';
import { FindingsTable } from '../components/FindingsTable';
import { SignedTable } from '../components/SignedTable';

type Tab = 'findings' | 'signed' | 'limits';

/** The clinical lead's view over every record: what is missing, what was signed, and when to raise the alarm. */
export default function ReviewPage() {
  const t = useTranslations('review');
  const [tab, setTab] = useState<Tab>('findings');
  const [page, setPage] = useState(1);
  const findings = useBoard(() => oversightApi.findings());
  const signed = useBoard(() => oversightApi.signed(page), [page]);
  const limits = useBoard(() => oversightApi.limits());

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <CountTabs
        label={t('views')}
        tabs={[
          { value: 'findings', label: t('tabs.findings'), count: findings.data?.length },
          { value: 'signed', label: t('tabs.signed'), count: signed.data?.pagination.total },
          {
            value: 'limits',
            label: t(limits.data?.waiting ? 'tabs.limitsWaiting' : 'tabs.limits'),
          },
        ]}
        value={tab}
        onValueChange={setTab}
      >
        {tab === 'findings' && (
          <Panel isFlush>
            <DataState
              {...findings}
              onRetry={findings.reload}
              empty={<EmptyState title={t('none')} />}
            >
              {(rows) => <FindingsTable findings={rows} onDone={() => void findings.reload()} />}
            </DataState>
          </Panel>
        )}
        {tab === 'signed' && (
          <Panel isFlush>
            <DataState
              {...signed}
              onRetry={signed.reload}
              isEmpty={({ visits }) => visits.length === 0}
              empty={<EmptyState title={t('noneSigned')} />}
            >
              {(data) => <SignedTable data={data} onPageChange={setPage} />}
            </DataState>
          </Panel>
        )}
        {tab === 'limits' && (
          <DataState {...limits} onRetry={limits.reload}>
            {(data) => <AlarmLimits data={data} onDone={() => void limits.reload()} />}
          </DataState>
        )}
      </CountTabs>
    </StaffPage>
  );
}
