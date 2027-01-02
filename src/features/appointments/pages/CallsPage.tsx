'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextLink } from '@/components/core/TextLink';
import { CountTabs } from '@/components/core/CountTabs';
import { SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { calcAge } from '@/lib/utils/patient.utils';
import { callsApi, type CallResult, type CallTask } from '../api/calls';
import { MoveDialog } from '../components/AppointmentDialogs';
import { BookDialog } from '../components/BookDialog';

const ADULT = 16;
const TABS = ['todo', 'done'] as const;

/** A child does not pick up the phone: the guardian does. */
function whomToCall({ patient }: CallTask): {
  name: string | null;
  relation: string | null;
  phone: string | null;
} {
  const age = calcAge(patient.dateOfBirth);
  const guardian =
    age !== null && age < ADULT
      ? (patient.relatives.find(({ isGuardian, phone }) => isGuardian && phone) ??
        patient.relatives.find(({ phone }) => phone))
      : undefined;
  return guardian
    ? { name: guardian.fullName, relation: guardian.relation, phone: guardian.phone ?? null }
    : { name: null, relation: null, phone: patient.phone };
}

const mayText = ({ results, patient, doneAt }: CallTask) =>
  !doneAt && patient.allowsReminders && results.includes('TEXT_SENT');

function Whom({ task }: { task: CallTask }) {
  const t = useTranslations('appointments.calls');
  const tCare = useTranslations('care');
  const tRelation = useTranslations('domain.relation');
  const { name, relation, phone } = whomToCall(task);
  return (
    <span className="block text-sm text-muted-foreground">
      {name &&
        `${t('guardian', {
          name,
          relation:
            relation && tRelation.has(relation as 'MOTHER')
              ? tRelation(relation as 'MOTHER').toLowerCase()
              : '',
        })}. `}
      {phone ? <TextLink href={`tel:${phone}`}>{phone}</TextLink> : tCare('noPhone')}
    </span>
  );
}

export default function CallsPage() {
  const t = useTranslations('appointments.calls');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const clinic = useClinicProfile();
  const [tab, setTab] = useState<(typeof TABS)[number]>('todo');
  const [dialog, setDialog] = useState<{
    kind: 'record' | 'text' | 'move' | 'book';
    task: CallTask;
  } | null>(null);
  const [form, set] = useForm({ result: '' as CallResult | '', note: '' });
  const { run, isBusy } = useAction();
  const board = useBoard(() => callsApi.list());
  const all = board.data ?? [];
  const lists = {
    todo: all.filter(({ doneAt }) => !doneAt),
    done: all.filter(({ doneAt }) => doneAt),
  };

  const closeDialog = () => setDialog(null);
  const openRecord = (task: CallTask) => {
    set({ result: '', note: '' });
    setDialog({ kind: 'record', task });
  };
  const record = (task: CallTask, result: CallResult) =>
    run(() => callsApi.record(task.id, { result, note: form.note.trim() || undefined }), {
      done: t('saved'),
      then: () => {
        closeDialog();
        void board.reload();
      },
    });

  const dateOf = ({ kind, booking, dueDate }: CallTask) =>
    booking && kind !== 'FOLLOW_UP'
      ? `${booking.startTime ?? ''}, ${format.date(booking.bookingDate)}`
      : t('due', { date: format.date(dueDate) });

  const messageOf = ({ kind, booking, dueDate }: CallTask) => {
    const words = { clinic: clinic.name ?? 'Seedwell Clinic', phone: clinic.phone ?? '' };
    return kind === 'REMINDER' && booking
      ? t('sms.REMINDER', {
          ...words,
          time: booking.startTime ?? '',
          date: format.date(booking.bookingDate),
        })
      : t('sms.FOLLOW_UP', { ...words, date: format.date(dueDate) });
  };

  const columns: Column<CallTask>[] = [
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: (task) => (
        <>
          <span className="font-semibold">{task.patient.fullName}</span>
          <Whom task={task} />
        </>
      ),
    },
    {
      key: 'task',
      header: t('columns.task'),
      cell: (task) => (
        <>
          {t(`kind.${task.kind}`)}
          <span className="block text-sm text-muted-foreground">
            {[dateOf(task), doctorName(task.doctorName)].filter(Boolean).join(', ')}
          </span>
        </>
      ),
    },
    {
      key: 'last',
      header: t('columns.last'),
      cell: ({ attempts }) => {
        const last = attempts.at(-1);
        if (!last) return <span className="text-muted-foreground">{t('never')}</span>;
        const missed = attempts.filter(({ result }) => result === 'NO_ANSWER').length;
        return (
          <>
            {t(`result.${last.result}`)}
            {last.result === 'NO_ANSWER' && missed > 1 && `, ${t('times', { count: missed })}`}
            <span className="block text-sm text-muted-foreground">
              {[format.dateTime(last.createdAt), last.by, last.note].filter(Boolean).join(', ')}
            </span>
          </>
        );
      },
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (task) =>
        !task.doneAt && (
          <span className="inline-flex gap-2">
            {mayText(task) && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setDialog({ kind: 'text', task })}
              >
                {t('text')}
              </Button>
            )}
            <Button size="sm" onClick={() => openRecord(task)}>
              {t('record')}
            </Button>
          </span>
        ),
    },
  ];

  const submit = (task: CallTask) => {
    if (form.result === 'RESCHEDULED') setDialog({ kind: 'move', task });
    else if (form.result === 'BOOKED') setDialog({ kind: 'book', task });
    else if (form.result) void record(task, form.result);
  };

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <CountTabs
        label={t('title')}
        value={tab}
        onValueChange={setTab}
        tabs={TABS.map((value) => ({
          value,
          label: t(`tabs.${value}`),
          count: lists[value].length,
        }))}
      >
        <Panel isFlush>
          <DataState {...board} onRetry={board.reload} isEmpty={() => false}>
            {() =>
              lists[tab].length ? (
                <ListTable label={t(`tabs.${tab}`)} columns={columns} rows={lists[tab]} />
              ) : (
                <EmptyState title={t(tab === 'todo' ? 'noneTodo' : 'noneDone')} />
              )
            }
          </DataState>
        </Panel>
        <p className="text-sm text-muted-foreground">{t('consentNote')}</p>
      </CountTabs>

      {dialog?.kind === 'record' && (
        <FormDialog
          isOpen
          onOpenChange={closeDialog}
          title={t('record')}
          description={
            <>
              <b className="text-foreground">{dialog.task.patient.fullName}</b>
              <Whom task={dialog.task} />
            </>
          }
          submitLabel={tCare('save')}
          isBusy={isBusy}
          blocked={!form.result && t('chooseResult')}
          onSubmit={() => submit(dialog.task)}
        >
          <Notice title={t(`kind.${dialog.task.kind}`)}>{t(`say.${dialog.task.kind}`)}</Notice>
          <SelectField
            label={t('outcome')}
            value={form.result}
            onValueChange={(result) => set({ result })}
            options={dialog.task.results
              .filter((result) => result !== 'TEXT_SENT')
              .map((value) => ({ value, label: t(`result.${value}`) }))}
          />
          <TextField
            label={tCare('note')}
            value={form.note}
            onValueChange={(note) => set({ note })}
            maxLength={500}
          />
        </FormDialog>
      )}
      {dialog?.kind === 'text' && (
        <FormDialog
          isOpen
          onOpenChange={closeDialog}
          title={t('textTitle')}
          description={<Whom task={dialog.task} />}
          submitLabel={t('textDone')}
          isBusy={isBusy}
          onSubmit={() => void record(dialog.task, 'TEXT_SENT')}
        >
          <p className="rounded-2xl bg-muted px-4 py-3">{messageOf(dialog.task)}</p>
          <p className="text-sm text-muted-foreground">{t('textNote')}</p>
        </FormDialog>
      )}
      {dialog?.kind === 'move' && dialog.task.booking && (
        <MoveDialog
          appointment={{ ...dialog.task.booking, patientName: dialog.task.patient.fullName }}
          onClose={closeDialog}
          onDone={() => void record(dialog.task, 'RESCHEDULED')}
        />
      )}
      {dialog?.kind === 'book' && (
        <BookDialog
          patient={{
            ...dialog.task.patient,
            gender: null,
            nationalId: null,
            address: null,
            isGuest: false,
            createdAt: '',
            lastVisit: null,
            oldCodes: [],
          }}
          start={{
            doctorId: dialog.task.doctorId ?? '',
            date: [dialog.task.dueDate.slice(0, 10), getClinicDateString()].sort().at(-1),
          }}
          onClose={closeDialog}
          onDone={() => void record(dialog.task, 'BOOKED')}
        />
      )}
    </StaffPage>
  );
}
