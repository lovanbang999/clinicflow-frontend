'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CountTabs } from '@/components/core/CountTabs';
import { Facts } from '@/components/core/Facts';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, Person, PriorityBadge } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import type { IncidentInput } from '@/features/safety/api/safety';
import { IncidentDialog } from '@/features/safety/components/IncidentDialog';
import { boardsApi } from '@/features/visits/api/boards';
import { visitsApi } from '@/features/visits/api/visits';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useNow } from '@/hooks/useNow';
import type { WorkOrder } from '@/types';
import { CONSENT_BY, EndObservationDialog, ProcedureDialog } from '../components/ProcedureDialogs';
import { reactionIncident } from '../utils/reaction';

const TABS = ['todo', 'watching', 'done'] as const;
type Tab = (typeof TABS)[number];

/** Watched means done already, and nobody has said yet that the patient is well. */
function tabOf({ progress, procedure }: WorkOrder): Tab | null {
  if (progress === 'NOT_DONE') return null;
  if (procedure && !procedure.endedAt && procedure.observeUntil) return 'watching';
  return procedure || progress === 'APPROVED' || progress === 'SEEN' ? 'done' : 'todo';
}

export default function ProceduresPage() {
  const t = useTranslations('procedures');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const now = useNow();
  const [tab, setTab] = useState<Tab>('todo');
  const [dialog, setDialog] = useState<{ kind: 'do' | 'end'; order: WorkOrder } | null>(null);
  const [incident, setIncident] = useState<{ start: Partial<IncidentInput>; name: string } | null>(
    null,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const board = useBoard(async () => {
    const [orders, config] = await Promise.all([boardsApi.procedures(), visitsApi.flowConfig()]);
    return { orders, config };
  });
  const reload = () => void board.reload();

  const orders = board.data?.orders ?? [];
  const lists = Object.fromEntries(
    TABS.map((name) => [name, orders.filter((order) => tabOf(order) === name)]),
  ) as Record<Tab, WorkOrder[]>;
  const minutesLeft = ({ procedure }: WorkOrder) =>
    procedure?.observeUntil
      ? Math.ceil((new Date(procedure.observeUntil).getTime() - now) / 60_000)
      : 0;
  const selected = orders.find(({ id }) => id === selectedId);

  const actionOf = (order: WorkOrder) => {
    if (tab === 'todo') {
      return order.isPaid || order.visit.urgent ? (
        <Button size="sm" onClick={() => setDialog({ kind: 'do', order })}>
          {t('do')}
        </Button>
      ) : (
        <Badge variant="warn">{t('unpaid')}</Badge>
      );
    }
    return tab === 'watching' ? (
      <Button size="sm" onClick={() => setDialog({ kind: 'end', order })}>
        {t('end')}
      </Button>
    ) : (
      <Button size="sm" variant="secondary" onClick={() => setSelectedId(order.id)}>
        {t('view')}
      </Button>
    );
  };

  const columns: Column<WorkOrder>[] = [
    {
      key: 'number',
      header: tCare('columns.number'),
      className: 'font-semibold',
      cell: ({ visit }) => visit.code.split('-').at(-1),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: ({ visit, procedure }) => (
        <Person patient={visit.patientProfile}>
          <PriorityBadge {...visit} />
          <AllergyBadge allergies={allergiesOf(visit.patientProfile)} />
          {procedure?.reaction && <Badge variant="destructive">{t('reaction')}</Badge>}
        </Person>
      ),
    },
    {
      key: 'service',
      header: tCare('columns.service'),
      cell: (order) => (
        <>
          <span className="font-semibold">{order.serviceName}</span>
          {tab === 'watching' && (
            <span className="block text-sm text-muted-foreground">
              {minutesLeft(order) > 0 ? t('left', { minutes: minutesLeft(order) }) : t('enough')}
            </span>
          )}
        </>
      ),
    },
    {
      key: 'doctor',
      header: tCare('columns.doctor'),
      className: '@max-2xl:hidden',
      cell: ({ orderedByName, visit }) => doctorName(orderedByName ?? visit.doctor.fullName),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: actionOf,
    },
  ];

  const consentRelation = CONSENT_BY.find(
    (value) => value === selected?.procedure?.consentRelation,
  );

  return (
    <StaffPage
      title={t('title')}
      subtitle={t(board.data?.config.procedures === false ? 'off' : 'subtitle')}
    >
      {lists.watching
        .filter((order) => minutesLeft(order) <= 0)
        .map((order) => (
          <Notice
            key={order.id}
            tone="warn"
            isAlert
            title={t('over', { name: order.visit.patientProfile.fullName })}
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setDialog({ kind: 'end', order })}
              >
                {t('end')}
              </Button>
            }
          >
            {order.serviceName}
          </Notice>
        ))}
      <div className="flex items-start gap-5">
        <div className="min-w-0 flex-1">
          <CountTabs
            label={t('title')}
            value={tab}
            onValueChange={(next) => {
              setTab(next);
              setSelectedId(null);
            }}
            tabs={TABS.map((value) => ({
              value,
              label: t(`tabs.${value}`),
              count: lists[value].length,
            }))}
          >
            <Panel isFlush>
              <DataState {...board} onRetry={board.reload}>
                {() =>
                  lists[tab].length ? (
                    <ListTable
                      label={t(`tabs.${tab}`)}
                      columns={columns}
                      rows={lists[tab]}
                      selectedId={selectedId ?? undefined}
                    />
                  ) : (
                    <EmptyState title={t(`none.${tab}`)} />
                  )
                }
              </DataState>
            </Panel>
          </CountTabs>
        </div>
        <SidePanel
          title={selected?.serviceName ?? ''}
          isOpen={!!selected}
          onClose={() => setSelectedId(null)}
        >
          {selected && (
            <div className="grid gap-4">
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.018em]">
                  {selected.serviceName}
                </h2>
                <p className="text-muted-foreground">{selected.visit.patientProfile.fullName}</p>
              </div>
              <p className="whitespace-pre-line">
                {selected.procedure?.note ?? selected.resultText}
              </p>
              <Facts
                facts={[
                  [t('facts.by'), selected.resultBy],
                  [t('facts.at'), selected.procedure && format.dateTime(selected.procedure.doneAt)],
                  [
                    t('facts.consent'),
                    selected.procedure?.consentBy &&
                      [
                        selected.procedure.consentBy,
                        consentRelation && t(`consent.${consentRelation}`),
                      ]
                        .filter(Boolean)
                        .join(', '),
                  ],
                  [
                    t('facts.medicines'),
                    selected.procedure?.medicines
                      .map(({ name, dose, lot }) => [name, dose, lot].filter(Boolean).join(', '))
                      .join('; '),
                  ],
                  [t('reaction'), selected.procedure?.reaction],
                  [t('facts.early'), selected.procedure?.endedEarlyReason],
                ]}
              />
            </div>
          )}
        </SidePanel>
      </div>

      {dialog?.kind === 'do' && (
        <ProcedureDialog
          order={dialog.order}
          patient={dialog.order.visit.patientProfile}
          onClose={() => setDialog(null)}
          onDone={() => {
            setDialog(null);
            reload();
          }}
        />
      )}
      {dialog?.kind === 'end' && (
        <EndObservationDialog
          order={dialog.order}
          patient={dialog.order.visit.patientProfile}
          onClose={() => setDialog(null)}
          onDone={(reaction) => {
            if (reaction) {
              setIncident({
                start: reactionIncident(dialog.order, dialog.order.visit, reaction),
                name: dialog.order.visit.patientProfile.fullName,
              });
            }
            setDialog(null);
            reload();
          }}
        />
      )}
      {incident && (
        <IncidentDialog
          start={incident.start}
          patientName={incident.name}
          onClose={() => setIncident(null)}
          onDone={() => {
            setIncident(null);
            reload();
          }}
        />
      )}
    </StaffPage>
  );
}
