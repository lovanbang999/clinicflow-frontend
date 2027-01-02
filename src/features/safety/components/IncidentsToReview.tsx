'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DateTimeField, TextField } from '@/components/core/fields';
import { CountTabs } from '@/components/core/CountTabs';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { EmptyState } from '@/components/core/EmptyState';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { useNow } from '@/hooks/useNow';
import { getClinicDateString, toClinicInput, toClinicInstant } from '@/lib/utils/clinic-date';
import { safetyApi, type Incident } from '../api/safety';
import { timeLeft } from '../utils';
import { IncidentState, LevelBadge } from './IncidentBadges';
import { ReviewIncidentDialog } from './ReviewIncidentDialog';

interface ToReviewProps {
  incidents: Incident[];
  onDone: () => void;
}

function CalledDialog({
  incident,
  onClose,
  onDone,
}: {
  incident: Incident;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('safety.call');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm(() => ({ to: '', at: toClinicInput(new Date()) }));
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { number: incident.number })}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={
        form.to.trim().length < 3
          ? tCare('tooShort', { min: 3 })
          : !form.at && `${t('at')}: ${tCare('required')}`
      }
      onSubmit={() =>
        run(
          () => safetyApi.called(incident.id, { to: form.to.trim(), at: toClinicInstant(form.at) }),
          {
            done: t('saved'),
            then: onDone,
          },
        )
      }
    >
      <TextField
        label={t('to')}
        value={form.to}
        onValueChange={(to) => set({ to })}
        maxLength={200}
        autoFocus
      />
      <DateTimeField
        label={t('at')}
        max={getClinicDateString()}
        value={form.at}
        onValueChange={(at) => set({ at })}
      />
      <p className="text-sm text-muted-foreground">{t('text')}</p>
    </FormDialog>
  );
}

/** The clinical lead's work: call the severe ones in, find the cause of each, close it. */
export function IncidentsToReview({ incidents, onDone }: ToReviewProps) {
  const t = useTranslations('safety');
  const format = useFormat();
  const now = useNow();
  const { run } = useAction();
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [opened, setOpened] = useState<Incident | null>(null);
  const [calling, setCalling] = useState<Incident | null>(null);

  const open = incidents.filter(({ status }) => status === 'OPEN');
  const closed = incidents.filter(({ status }) => status === 'CLOSED');
  const toCall = open.filter(({ isSevere, calledAt }) => isSevere && !calledAt);
  const rows = tab === 'open' ? open : closed;

  const look = (incident: Incident) => {
    setOpened(incident);
    if (!incident.seenAt) void run(() => safetyApi.seen(incident.id), { isQuiet: true });
  };
  const finish = () => {
    setOpened(null);
    setCalling(null);
    onDone();
  };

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
      cell: ({ kind, patient, happenedAt }) => (
        <>
          <p className="font-semibold">{t(`kinds.${kind}`)}</p>
          <p className="text-sm text-muted-foreground">
            {[patient?.fullName ?? t('incidents.noPatient'), format.date(happenedAt)].join(', ')}
          </p>
        </>
      ),
    },
    {
      key: 'level',
      header: t('incidents.level'),
      cell: ({ level }) => <LevelBadge level={level} />,
    },
    {
      key: 'reporter',
      header: t('incidents.reporter'),
      className: '@max-2xl:hidden',
      cell: ({ reportedBy }) => reportedBy,
    },
    {
      key: 'state',
      header: t('incidents.state'),
      cell: (incident) => <IncidentState incident={incident} />,
    },
    {
      key: 'actions',
      header: t('incidents.openOne'),
      align: 'right',
      isAction: true,
      cell: (incident) => (
        <Button
          size="sm"
          variant={incident.status === 'OPEN' ? 'default' : 'secondary'}
          aria-label={`${t(incident.status === 'OPEN' ? 'incidents.openOne' : 'incidents.viewOne')}: ${incident.number}`}
          onClick={() => look(incident)}
        >
          {t(incident.status === 'OPEN' ? 'incidents.openOne' : 'incidents.viewOne')}
        </Button>
      ),
    },
  ];

  return (
    <>
      {toCall.map((incident) => {
        const { isOver, total } = timeLeft(incident.callDueAt, now);
        return (
          <Notice
            key={incident.id}
            tone="danger"
            isAlert
            title={t('call.bar', { number: incident.number })}
            action={
              <Button size="sm" variant="on-tint" onClick={() => setCalling(incident)}>
                {t('call.action')}
              </Button>
            }
          >
            {[
              t(`kinds.${incident.kind}`),
              t(isOver ? 'call.over' : 'call.left', { minutes: total }),
            ].join('. ')}
          </Notice>
        );
      })}
      <CountTabs
        label={t('incidents.views')}
        tabs={[
          { value: 'open', label: t('incidents.open'), count: open.length },
          { value: 'closed', label: t('incidents.closed'), count: closed.length },
        ]}
        value={tab}
        onValueChange={setTab}
      >
        <Panel isFlush>
          {rows.length ? (
            <ListTable label={t('incidents.title')} columns={columns} rows={rows} />
          ) : (
            <EmptyState title={t(tab === 'open' ? 'incidents.noneOpen' : 'incidents.noneClosed')} />
          )}
        </Panel>
      </CountTabs>
      {opened && (
        <ReviewIncidentDialog incident={opened} onClose={() => setOpened(null)} onDone={finish} />
      )}
      {calling && (
        <CalledDialog incident={calling} onClose={() => setCalling(null)} onDone={finish} />
      )}
    </>
  );
}
