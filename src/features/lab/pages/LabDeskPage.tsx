'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PrinterIcon } from '@phosphor-icons/react';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { Facts } from '@/components/core/Facts';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Person, PriorityBadge } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { boardsApi } from '@/features/visits/api/boards';
import { ResultView } from '@/features/visits/components/ResultView';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import type { CriticalAlert, WorkOrder } from '@/types';
import {
  ApproveDialog,
  CallDialog,
  RedoDialog,
  SendOutDialog,
} from '../components/desk/CheckDialogs';
import { ResultDialog } from '../components/desk/ResultDialog';
import { StartDialog } from '../components/desk/StartDialog';
import { TubeLabelDialog } from '../components/desk/TubeLabel';

const TABS = ['todo', 'approve', 'done', 'out'] as const;
type Tab = (typeof TABS)[number];

type Dialog =
  | { kind: 'start' | 'result' | 'approve' | 'redo' | 'call' | 'sendOut'; order: WorkOrder }
  | { kind: 'label'; order: WorkOrder; code: string };

function tabOf({ progress, sentOutTo }: WorkOrder): Tab | null {
  switch (progress) {
    case 'ORDERED':
      return 'todo';
    case 'IN_PROGRESS':
      return sentOutTo ? 'out' : 'todo';
    case 'AWAITING_APPROVAL':
      return 'approve';
    case 'NOT_DONE':
      return null;
    default:
      return 'done';
  }
}

const isUntold = (alert: CriticalAlert | null | undefined) =>
  !!alert && !alert.calledAt && !alert.acknowledgedAt;

function LabDeskPage({ asked }: { asked: string | null }) {
  const t = useTranslations('labDesk');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const [tab, setTab] = useState<Tab>('todo');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [selectedId, setSelectedId] = useState(asked);
  const board = useBoard(boardsApi.lab);
  const orders = board.data ?? [];
  const today = getClinicDateString();

  const lists = Object.fromEntries(
    TABS.map((name) => [name, orders.filter((order) => tabOf(order) === name)]),
  ) as Record<Tab, WorkOrder[]>;
  const selected = orders.find(({ id }) => id === selectedId);
  const closeDialog = () => setDialog(null);
  const finish = () => {
    closeDialog();
    void board.reload();
  };
  /** A dangerous result has to be told at once, so the call form follows. */
  const afterResult = async (order: WorkOrder) => {
    closeDialog();
    await board.reload();
    const saved = await boardsApi.lab().catch(() => []);
    const fresh = saved.find(({ id }) => id === order.id);
    if (fresh && isUntold(fresh.alert)) setDialog({ kind: 'call', order: fresh });
  };

  const alertBadge = ({ alert }: WorkOrder) => {
    if (!alert) return null;
    if (alert.acknowledgedAt) return <Badge variant="done">{t('alert.known')}</Badge>;
    return alert.calledAt ? (
      <Badge variant="warn">{t('alert.called', { time: format.time(alert.calledAt) })}</Badge>
    ) : (
      <Badge variant="destructive">{t('alert.notCalled')}</Badge>
    );
  };

  const actionOf = (order: WorkOrder) => {
    const open = (kind: Exclude<Dialog['kind'], 'label'>) => () => setDialog({ kind, order });
    if (order.progress === 'ORDERED') {
      return order.isPaid || order.visit.urgent ? (
        <Button size="sm" onClick={open('start')}>
          {t(order.service?.needsSample ? 'sample' : 'start')}
        </Button>
      ) : (
        <Badge variant="warn">{t('unpaid')}</Badge>
      );
    }
    if (order.progress === 'IN_PROGRESS') {
      return (
        <span className="inline-flex flex-wrap justify-end gap-2">
          {order.sampleCode && (
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label={`${t('label')} ${order.sampleCode}`}
              onClick={() => setDialog({ kind: 'label', order, code: order.sampleCode! })}
            >
              <Icon icon={PrinterIcon} size={17} />
            </Button>
          )}
          {order.sampleCode && !order.sentOutTo && (
            <Button size="sm" variant="secondary" onClick={open('sendOut')}>
              {t('sendOut')}
            </Button>
          )}
          <Button size="sm" onClick={open('result')}>
            {t('enter')}
          </Button>
        </span>
      );
    }
    return order.progress === 'AWAITING_APPROVAL' ? (
      <Button size="sm" onClick={open('approve')}>
        {t('check')}
      </Button>
    ) : (
      <Button size="sm" variant="secondary" onClick={() => setSelectedId(order.id)}>
        {t('see')}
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
      cell: (order) => (
        <Person patient={order.visit.patientProfile}>
          <PriorityBadge {...order.visit} />
          {alertBadge(order)}
          {order.sentOutTo &&
            order.progress === 'IN_PROGRESS' &&
            !!order.expectedAt &&
            order.expectedAt.slice(0, 10) < today && (
              <Badge variant="destructive">{t('late')}</Badge>
            )}
        </Person>
      ),
    },
    {
      key: 'service',
      header: tCare('columns.service'),
      cell: (order) => (
        <>
          <span className="font-semibold">{order.serviceName}</span>
          <span className="block text-sm text-muted-foreground">
            {[
              order.sampleCode && t('code', { code: order.sampleCode }),
              tab === 'out' &&
                t('sentTo', {
                  place: order.sentOutTo ?? '',
                  date: order.expectedAt ? format.date(order.expectedAt) : '',
                }),
              order.redoReason && t('redone', { reason: order.redoReason }),
            ]
              .filter(Boolean)
              .join('. ')}
          </span>
        </>
      ),
    },
    {
      key: 'doctor',
      header: tCare('columns.doctor'),
      className: 'max-lg:hidden',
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

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      {orders
        .filter(({ alert }) => isUntold(alert))
        .map((order) => (
          <Notice
            key={order.id}
            tone="danger"
            isAlert
            title={order.alert!.finding}
            action={
              <Button
                size="sm"
                variant="on-tint"
                onClick={() => setDialog({ kind: 'call', order })}
              >
                {t('alert.call')}
              </Button>
            }
          >
            {t('alert.raised', {
              name: order.visit.patientProfile.fullName,
              doctor: doctorName(order.visit.doctor.fullName),
              time: format.time(order.alert!.raisedAt),
            })}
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
              <ResultView order={selected} />
              <Facts
                facts={[
                  [t('info.enteredBy'), selected.resultBy],
                  [t('info.approvedBy'), selected.approvedBy],
                  [t('info.at'), selected.approvedAt && format.dateTime(selected.approvedAt)],
                  [t('info.previous'), selected.redoReason],
                ]}
              />
              {tabOf(selected) === 'done' && selected.visit.status === 'OPEN' && (
                <Button
                  variant="secondary"
                  onClick={() => setDialog({ kind: 'result', order: selected })}
                >
                  {t('correct')}
                </Button>
              )}
            </div>
          )}
        </SidePanel>
      </div>

      {dialog?.kind === 'start' && (
        <StartDialog
          order={dialog.order}
          onClose={closeDialog}
          onDone={finish}
          onSampled={(code) => {
            setDialog({ kind: 'label', order: dialog.order, code });
            void board.reload();
          }}
        />
      )}
      {dialog?.kind === 'label' && (
        <TubeLabelDialog order={dialog.order} code={dialog.code} onClose={closeDialog} />
      )}
      {dialog?.kind === 'result' && (
        <ResultDialog order={dialog.order} onClose={closeDialog} onDone={afterResult} />
      )}
      {dialog?.kind === 'approve' && (
        <ApproveDialog
          order={dialog.order}
          onClose={closeDialog}
          onDone={finish}
          onRedo={() => setDialog({ kind: 'redo', order: dialog.order })}
        />
      )}
      {dialog?.kind === 'redo' && (
        <RedoDialog
          order={dialog.order}
          patientName={dialog.order.visit.patientProfile.fullName}
          onClose={closeDialog}
          onDone={finish}
        />
      )}
      {dialog?.kind === 'call' && (
        <CallDialog order={dialog.order} onClose={closeDialog} onDone={finish} />
      )}
      {dialog?.kind === 'sendOut' && (
        <SendOutDialog order={dialog.order} onClose={closeDialog} onDone={finish} />
      )}
    </StaffPage>
  );
}

export default askedPage('order', LabDeskPage);
