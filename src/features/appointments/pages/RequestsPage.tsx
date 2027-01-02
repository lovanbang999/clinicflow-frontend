'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PhoneIcon } from '@phosphor-icons/react';
import { CountTabs } from '@/components/core/CountTabs';
import { Facts } from '@/components/core/Facts';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';
import { requestsApi, type RequestDecision, type ServiceRequest } from '../api/requests';
import { MoveDialog } from '../components/AppointmentDialogs';

const TABS = ['waiting', 'confirmed', 'arrived', 'cancelled'] as const;
type Tab = (typeof TABS)[number];

const tabOf = ({ status, booking }: ServiceRequest): Tab => {
  if (status === 'CANCELLED') return 'cancelled';
  if (booking.visit) return 'arrived';
  return status === 'WAITING' ? 'waiting' : 'confirmed';
};

const TONE: Record<RequestDecision, 'secondary' | 'done' | 'lab' | 'warn'> = {
  WAITING: 'secondary',
  APPROVED: 'done',
  CHANGED: 'lab',
  POSTPONED: 'warn',
  DECLINED: 'warn',
};

const LEAST_NOTE = 5;

/** Confirms the time, after a call where one is needed. */
function ConfirmDialog({
  request,
  onClose,
  onDone,
}: {
  request: ServiceRequest;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('appointments.requests');
  const tCare = useTranslations('care');
  const format = useFormat();
  const [note, setNote] = useState('');
  const { run, isBusy } = useAction();
  const { booking, callReasons } = request;
  const needsCall = callReasons.length > 0;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('confirmTitle')}
      description={`${booking.patientProfile.fullName}, ${booking.startTime}, ${format.date(booking.bookingDate)}`}
      submitLabel={t('confirm')}
      isBusy={isBusy}
      blocked={
        needsCall && note.trim().length < LEAST_NOTE && tCare('tooShort', { min: LEAST_NOTE })
      }
      onSubmit={() =>
        run(() => requestsApi.confirm(request.id, note.trim() || undefined), {
          done: t('confirmed', { code: booking.bookingCode }),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      {needsCall && (
        <>
          <Notice tone="warn" title={t('callTitle')}>
            {callReasons.map((reason) => (
              <p key={reason}>{t(`callReasons.${reason}`)}</p>
            ))}
            <p className="mt-1 font-semibold">{booking.patientProfile.phone ?? tCare('noPhone')}</p>
          </Notice>
          <TextField label={t('callNote')} value={note} onValueChange={setNote} maxLength={500} />
        </>
      )}
      <p className="text-muted-foreground">{t('holdOnly')}</p>
    </FormDialog>
  );
}

function DeclineDialog({
  request,
  onClose,
  onDone,
}: {
  request: ServiceRequest;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('appointments.requests');
  const tCare = useTranslations('care');
  const [reason, setReason] = useState('');
  const { run, isBusy } = useAction();

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('declineTitle')}
      description={t('declineText')}
      submitLabel={request.status === 'WAITING' ? t('decline') : t('cancel')}
      isDestructive
      isBusy={isBusy}
      blocked={reason.trim().length < LEAST_NOTE && tCare('tooShort', { min: LEAST_NOTE })}
      onSubmit={() =>
        run(() => requestsApi.decline(request.id, reason.trim()), {
          done: t('declined'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      <TextField
        label={tCare('reason')}
        value={reason}
        onValueChange={setReason}
        rows={2}
        maxLength={500}
      />
    </FormDialog>
  );
}

export default function RequestsPage() {
  const t = useTranslations('appointments.requests');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const testName = useTestName();
  const [tab, setTab] = useState<Tab>('waiting');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{
    kind: 'confirm' | 'decline' | 'move';
    request: ServiceRequest;
  } | null>(null);
  const board = useBoard(() => requestsApi.list());
  const all = board.data ?? [];
  const shown = all.filter((request) => tabOf(request) === tab);
  const selected = shown.find(({ id }) => id === selectedId);
  const closeDialog = () => setDialog(null);

  const attention = ({ callReasons, callNote, status }: ServiceRequest) => {
    if (status === 'CANCELLED' || !callReasons.length) {
      return <span className="text-muted-foreground">{t('nothing')}</span>;
    }
    return (
      <Badge variant={callNote ? 'secondary' : 'warn'}>
        <Icon icon={PhoneIcon} active size={15} />
        {t(callNote ? 'called' : 'needsCall')}
      </Badge>
    );
  };

  const columns: Column<ServiceRequest>[] = [
    {
      key: 'time',
      header: t('columns.time'),
      className: 'whitespace-nowrap',
      cell: ({ booking }) => (
        <>
          <span className="font-semibold">{booking.startTime}</span>
          <span className="text-sm text-muted-foreground md:block max-md:ml-2">
            {format.dayMonth(booking.bookingDate)}
          </span>
        </>
      ),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: ({ booking }) => <Person patient={booking.patientProfile} withBirth={false} />,
    },
    {
      key: 'services',
      header: t('columns.services'),
      cell: ({ items }) => (
        <>
          {t('services', { count: items.length })}
          <span className="block text-sm text-muted-foreground">
            {format.money(items.reduce((sum, { price }) => sum + Number(price), 0))}
          </span>
        </>
      ),
    },
    { key: 'attention', header: t('columns.attention'), cell: attention },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (request) =>
        tabOf(request) === 'waiting' && (
          <Button size="sm" onClick={() => setDialog({ kind: 'confirm', request })}>
            {t('confirm')}
          </Button>
        ),
    },
  ];

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <CountTabs
        label={t('title')}
        value={tab}
        onValueChange={setTab}
        tabs={TABS.map((value) => ({
          value,
          label: t(`tabs.${value}`),
          count: all.filter((request) => tabOf(request) === value).length,
        }))}
      >
        <div className="flex items-start gap-5">
          <Panel isFlush className="flex-1">
            <DataState {...board} onRetry={board.reload} isEmpty={() => false}>
              {() =>
                shown.length ? (
                  <ListTable
                    label={t(`tabs.${tab}`)}
                    columns={columns}
                    rows={shown}
                    selectedId={selectedId}
                    onSelect={({ id }) => setSelectedId(id === selectedId ? null : id)}
                  />
                ) : (
                  <EmptyState title={t('none')} />
                )
              }
            </DataState>
          </Panel>
          <SidePanel title={t('details')} isOpen={!!selected} onClose={() => setSelectedId(null)}>
            {selected && (
              <div className="grid gap-4">
                <Person
                  patient={selected.booking.patientProfile}
                  code={selected.booking.bookingCode}
                  withBirth={false}
                  withAvatar
                />
                <StatusBadge
                  kind="request"
                  status={selected.status}
                  className="justify-self-start"
                />
                {selected.callReasons.length > 0 &&
                  !selected.callNote &&
                  selected.status === 'WAITING' && (
                    <Notice tone="warn" title={t('callTitle')}>
                      {selected.callReasons.map((reason) => (
                        <p key={reason}>{t(`callReasons.${reason}`)}</p>
                      ))}
                    </Notice>
                  )}
                <Facts
                  facts={[
                    [
                      tCare('facts.appointment'),
                      `${selected.booking.startTime}, ${format.date(selected.booking.bookingDate)}`,
                    ],
                    [tCare('facts.doctor'), doctorName(selected.booking.doctor.fullName)],
                    [tCare('facts.phone'), selected.booking.patientProfile.phone],
                    [t('patientNote'), selected.note],
                    [t('called'), selected.callNote],
                    [t('reason'), selected.cancelReason],
                  ]}
                />
                <div className="border-t border-border pt-4">
                  <h2 className="mb-2 font-semibold">{t('wanted')}</h2>
                  <ul className="grid gap-2.5">
                    {selected.items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          {testName({ testName: item.name })}
                          <span className="block text-sm text-muted-foreground">
                            {[
                              format.money(item.price),
                              item.changedToName && testName({ testName: item.changedToName }),
                              item.reason,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </span>
                        <Badge variant={TONE[item.decision]}>
                          {t(`decision.${item.decision}`)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
                {['waiting', 'confirmed'].includes(tabOf(selected)) && (
                  <div className="flex flex-wrap gap-2 border-t border-border pt-4 *:flex-1">
                    {tabOf(selected) === 'waiting' && (
                      <Button onClick={() => setDialog({ kind: 'confirm', request: selected })}>
                        {t('confirm')}
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      onClick={() => setDialog({ kind: 'move', request: selected })}
                    >
                      {t('move')}
                    </Button>
                    <Button
                      variant="secondary-danger"
                      onClick={() => setDialog({ kind: 'decline', request: selected })}
                    >
                      {t(tabOf(selected) === 'waiting' ? 'decline' : 'cancel')}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </SidePanel>
        </div>
      </CountTabs>

      {dialog?.kind === 'confirm' && (
        <ConfirmDialog request={dialog.request} onClose={closeDialog} onDone={board.reload} />
      )}
      {dialog?.kind === 'decline' && (
        <DeclineDialog request={dialog.request} onClose={closeDialog} onDone={board.reload} />
      )}
      {dialog?.kind === 'move' && (
        <MoveDialog
          appointment={{
            ...dialog.request.booking,
            patientName: dialog.request.booking.patientProfile.fullName,
          }}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
    </StaffPage>
  );
}
