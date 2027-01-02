'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { safetyApi, type Incident } from '../api/safety';
import { IncidentDialog, SEVERE_LEVELS } from '../components/IncidentDialog';
import { IncidentsToReview } from '../components/IncidentsToReview';

/** Reports of what went wrong. Everybody may send one, the clinical lead sees them all. */
export default function IncidentsPage() {
  const t = useTranslations('safety');
  const format = useFormat();
  const [isReporting, setIsReporting] = useState(false);
  const [sent, setSent] = useState<Incident | null>(null);
  const isLead = can(
    useAuthStore((state) => state.user),
    'emergency.review',
  );
  const board = useBoard(() => safetyApi.incidents());

  const columns: Column<Incident>[] = [
    {
      key: 'number',
      header: t('incidents.number'),
      className: 'font-semibold',
      cell: ({ number }) => number,
    },
    {
      key: 'what',
      header: t('incidents.what'),
      className: '@max-2xl:basis-3/4',
      cell: ({ kind, what, place }) => (
        <>
          <span className="font-semibold">{t(`kinds.${kind}`)}</span>
          <span className="block text-sm text-muted-foreground">{[what, place].join('. ')}</span>
        </>
      ),
    },
    {
      key: 'level',
      header: t('incidents.level'),
      cell: ({ level }) => (
        <Badge variant={SEVERE_LEVELS.includes(level) ? 'destructive' : 'secondary'}>{level}</Badge>
      ),
    },
    {
      key: 'when',
      header: t('incidents.when'),
      className: 'whitespace-nowrap',
      cell: ({ happenedAt }) => format.dateTime(happenedAt),
    },
    {
      key: 'status',
      header: t('incidents.report'),
      cell: ({ status, reportedBy }) => (
        <>
          <Badge variant={status === 'OPEN' ? 'waiting' : 'done'}>
            {t(`incidents.status.${status}`)}
          </Badge>
          {reportedBy && <span className="block text-sm text-muted-foreground">{reportedBy}</span>}
        </>
      ),
    },
  ];

  return (
    <StaffPage
      title={t('incidents.title')}
      subtitle={t(isLead ? 'incidents.leadSubtitle' : 'incidents.subtitle')}
      actions={
        <Button onClick={() => setIsReporting(true)}>
          <Icon icon={PlusIcon} size={18} />
          {t('incidents.report')}
        </Button>
      }
    >
      {sent && (
        <Notice
          tone={SEVERE_LEVELS.includes(sent.level) ? 'danger' : 'info'}
          isAlert
          title={
            SEVERE_LEVELS.includes(sent.level)
              ? t('severe.call')
              : t('form.sent', { number: sent.number })
          }
        >
          {SEVERE_LEVELS.includes(sent.level) && t('severe.callText')}
        </Notice>
      )}
      {isLead ? (
        <DataState {...board} onRetry={board.reload} isEmpty={() => false}>
          {(incidents) => (
            <IncidentsToReview incidents={incidents} onDone={() => void board.reload()} />
          )}
        </DataState>
      ) : (
        <Panel isFlush>
          <DataState
            {...board}
            onRetry={board.reload}
            empty={<EmptyState title={t('incidents.none')} />}
          >
            {(rows) => <ListTable label={t('incidents.title')} columns={columns} rows={rows} />}
          </DataState>
        </Panel>
      )}
      {isReporting && (
        <IncidentDialog
          onClose={() => setIsReporting(false)}
          onDone={(incident) => {
            setIsReporting(false);
            setSent(incident);
            void board.reload();
          }}
        />
      )}
    </StaffPage>
  );
}
