'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { AccessLog } from '@/features/access/components/AccessLog';
import { useBoard } from '@/hooks/useBoard';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { oversightApi, type DataRequest } from '../api/oversight';
import { DataRequests, NewRequestDialog } from '../components/DataRequests';
import { Duties } from '../components/Duties';
import { RoleTable } from '../components/RoleTable';

type Tab = 'duties' | 'log' | 'requests' | 'roles';

/** What the law asks for, who looked at which record, and what patients asked about their data. */
function CompliancePage({ asked }: { asked: string | null }) {
  const t = useTranslations('compliance');
  const user = useAuthStore((state) => state.user);
  // Both name patients: the owner does not see them
  const mayReadLog = can(user, 'audit.read');
  const mayAnswer = can(user, 'privacy.manage');
  const tabs: Tab[] = [
    'duties',
    ...(mayReadLog ? (['log'] as const) : []),
    ...(mayAnswer ? (['requests'] as const) : []),
    'roles',
  ];
  const [wanted, setTab] = useState(asked);
  const tab = tabs.find((one) => one === wanted) ?? 'duties';
  const [isAdding, setIsAdding] = useState(false);
  const board = useBoard(() => oversightApi.overview());
  const requests = useBoard<DataRequest[]>(
    () => (mayAnswer ? oversightApi.requests() : Promise.resolve([])),
    [mayAnswer],
  );

  const counts: Partial<Record<Tab, number>> = {
    duties: board.data?.duties.filter(({ doneAt }) => !doneAt).length,
    requests: requests.data?.filter(({ status }) => status === 'OPEN').length,
  };

  return (
    <StaffPage
      title={t('title')}
      subtitle={t('subtitle')}
      actions={
        tab === 'requests' && (
          <Button onClick={() => setIsAdding(true)}>
            <Icon icon={PlusIcon} size={18} />
            {t('requests.add')}
          </Button>
        )
      }
    >
      <CountTabs
        label={t('views')}
        tabs={tabs.map((value) => ({ value, label: t(`tabs.${value}`), count: counts[value] }))}
        value={tab}
        onValueChange={setTab}
      >
        {tab === 'duties' && (
          <DataState {...board} onRetry={board.reload}>
            {(data) => <Duties data={data} onDone={() => void board.reload()} />}
          </DataState>
        )}
        {tab === 'log' && <AccessLog />}
        {tab === 'requests' && (
          <Panel isFlush>
            <DataState
              {...requests}
              onRetry={requests.reload}
              empty={<EmptyState title={t('requests.none')} />}
            >
              {(rows) => <DataRequests requests={rows} onDone={() => void requests.reload()} />}
            </DataState>
          </Panel>
        )}
        {tab === 'roles' && <RoleTable />}
      </CountTabs>
      {isAdding && (
        <NewRequestDialog
          onClose={() => setIsAdding(false)}
          onDone={() => {
            setIsAdding(false);
            void requests.reload();
          }}
        />
      )}
    </StaffPage>
  );
}

export default askedPage('tab', CompliancePage);
