'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, PriorityBadge, usePatientLine } from '@/components/clinic/Person';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { requestsApi } from '@/features/appointments/api/requests';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { minutesSince, useNow } from '@/hooks/useNow';
import { Link, useRouter } from '@/i18n/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import type { BoardVisit, MedicineQuestion } from '@/types';
import { boardsApi, type LateResult } from '../api/boards';
import { orderWorkApi } from '../api/order-work';
import { visitsApi } from '../api/visits';
import { DropReferralDialog } from '../components/DeskDialogs';
import { ResultView } from '../components/ResultView';
import { VitalTiles } from '../components/VitalTiles';
import { WithdrawDialog } from '../components/WithdrawDialog';
import { orderStep } from '../utils/order-step';

type Dialog =
  | { kind: 'urgent'; visit: BoardVisit }
  | { kind: 'withdraw'; order: { id: string; serviceName: string } }
  | { kind: 'drop'; visit: BoardVisit }
  | { kind: 'late'; result: LateResult }
  | { kind: 'answer'; visit: BoardVisit; question: MedicineQuestion };

const reasonOf = (visit: BoardVisit, me?: string) =>
  visit.doctors.find(({ doctorId }) => doctorId === me)?.referralQuestion ??
  visit.booking?.patientNotes ??
  visit.patientNotes;

export default function DoctorQueuePage() {
  const t = useTranslations('doctorDesk');
  const router = useRouter();
  const line = usePatientLine();
  const now = useNow();
  const doctorName = useDoctorName();
  const user = useAuthStore((state) => state.user);
  const { run, isBusy } = useAction();
  const [calledId, setCalledId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const board = useBoard(async () => {
    const [day, requests] = await Promise.all([boardsApi.doctor(), requestsApi.toReview()]);
    return { ...day, requests };
  });
  const reload = () => void board.reload();
  const closeDialog = () => setDialog(null);
  const finish = () => {
    closeDialog();
    reload();
  };

  const visits = board.data?.visits ?? [];
  const queue = visits.filter(({ place }) => place !== null && place !== undefined);
  const mine = (visit: BoardVisit) => visit.currentDoctorId === user?.id;
  const current = visits.find((visit) => mine(visit) && visit.station === 'WITH_DOCTOR');
  const atTests = visits.filter((visit) => mine(visit) && visit.station === 'DIAGNOSTICS');
  const away = visits.filter(
    (visit) => !mine(visit) && visit.doctorId === user?.id && visit.status === 'OPEN',
  );

  const enter = (visit: BoardVisit, { early = false, pause = null as BoardVisit | null } = {}) =>
    run(
      async () => {
        if (pause) await visitsApi.pause(pause.id);
        await visitsApi.take(visit.id, early);
      },
      { then: () => router.push(`/staff/consult/${visit.id}`), onError: reload },
    );

  /** Why the patient cannot come in yet, if there is a reason. */
  const waitsFor = (visit: BoardVisit) => {
    if (visit.station === 'WAITING_VITALS') return t('badges.vitals');
    return visit.owes && !visit.urgent && !visit.seenAt && t('badges.fee');
  };

  const actionsOf = (visit: BoardVisit, isFirst: boolean) => {
    if (waitsFor(visit)) return null;
    if (current && visit.urgent) {
      return (
        <Button
          size="sm"
          variant="destructive"
          onClick={() => setDialog({ kind: 'urgent', visit })}
        >
          {t('urgent.take')}
        </Button>
      );
    }
    if (calledId === visit.id) {
      return (
        <>
          <Button
            size="sm"
            variant="secondary"
            disabled={isBusy}
            onClick={() =>
              run(() => visitsApi.missedCall(visit.id), {
                done: t('absentDone'),
                then: () => {
                  setCalledId(null);
                  reload();
                },
              })
            }
          >
            {t('absent')}
          </Button>
          <Button
            size="sm"
            disabled={isBusy || !!current}
            onClick={() => enter(visit)}
            title={current && t('busy')}
          >
            {t('enter')}
          </Button>
        </>
      );
    }
    return (
      <Button
        size="sm"
        variant={isFirst && !current ? 'default' : 'secondary'}
        aria-label={`${t('call')}: ${visit.patientProfile.fullName}`}
        onClick={() => setCalledId(visit.id)}
      >
        {t('call')}
      </Button>
    );
  };

  const badgesOf = (visit: BoardVisit) => {
    const wait = waitsFor(visit);
    return (
      <div className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
        <PriorityBadge {...visit} />
        {visit.pausedAt && <Badge variant="live">{t('badges.paused')}</Badge>}
        {visit.station === 'AWAITING_CONCLUSION' && !visit.pausedAt && (
          <Badge variant="lab">{t('badges.conclusion')}</Badge>
        )}
        {visit.missedCalls > 0 && <Badge variant="warn">{t('badges.missed')}</Badge>}
        {wait && <Badge variant="waiting">{wait}</Badge>}
        <AllergyBadge allergies={allergiesOf(visit.patientProfile)} />
      </div>
    );
  };

  const subLine = (visit: BoardVisit) =>
    [
      visit.code.split('-').at(-1),
      line(visit.patientProfile, { withBirth: false }),
      t('waiting', { minutes: minutesSince(visit.stationSince, now) }),
    ].join(', ');

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle', { count: queue.length })}>
      {visits.flatMap((visit) =>
        visit.medicineQuestions.map((question) => (
          <Notice
            key={question.id}
            tone="warn"
            title={t('medicine.title', {
              medicine: question.medicineName,
              name: visit.patientProfile.fullName,
            })}
            action={
              <span className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setDialog({ kind: 'answer', visit, question })}
                >
                  {t('medicine.answer')}
                </Button>
                <Button asChild size="sm">
                  <Link href={`/staff/record/${visit.id}?replace=1`}>{t('medicine.replace')}</Link>
                </Button>
              </span>
            }
          >
            {question.question}
          </Notice>
        )),
      )}
      {board.data?.lateResults.map((result) => (
        <Panel
          key={result.id}
          title={t('late.title', { name: result.visit.patientProfile.fullName })}
        >
          <p className="mb-2 font-medium">{result.serviceName}</p>
          <ResultView order={result} />
          <Button size="sm" className="mt-3" onClick={() => setDialog({ kind: 'late', result })}>
            {t('late.handle')}
          </Button>
        </Panel>
      ))}
      {!!board.data?.requests.length && (
        <Notice
          title={t('requests', { count: board.data.requests.length })}
          action={
            <Button asChild size="sm" variant="secondary">
              <Link href="/staff/requests">{t('review')}</Link>
            </Button>
          }
        />
      )}
      {current && (
        <section className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-live-soft px-5 py-4">
          <Avatar name={current.patientProfile.fullName} size="lg" />
          <div className="min-w-0 flex-1 basis-48">
            <p className="font-semibold">{current.patientProfile.fullName}</p>
            <p className="text-sm">
              {[current.code.split('-').at(-1), reasonOf(current, user?.id)]
                .filter(Boolean)
                .join(', ')}
            </p>
          </div>
          <Badge variant="live">{t('now')}</Badge>
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={() =>
              run(() => visitsApi.pause(current.id), { done: t('paused'), then: reload })
            }
          >
            {t('pause')}
          </Button>
          <Button asChild>
            <Link href={`/staff/consult/${current.id}`}>{t('openRecord')}</Link>
          </Button>
        </section>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_330px]">
        <section aria-label={t('queue')} className="grid min-w-0 gap-3">
          <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{t('queue')}</h2>
          <DataState {...board} onRetry={board.reload}>
            {() =>
              queue.length ? (
                <ul className="grid gap-3">
                  {queue.map((visit, index) => (
                    <Surface as="li" key={visit.id}>
                      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                        <Avatar name={visit.patientProfile.fullName} />
                        <div className="min-w-0 flex-1 basis-44">
                          <p className="font-semibold">{visit.patientProfile.fullName}</p>
                          <p className="text-sm text-muted-foreground">{subLine(visit)}</p>
                          {badgesOf(visit)}
                        </div>
                        <div className="flex flex-wrap gap-2">{actionsOf(visit, index === 0)}</div>
                      </div>
                      {reasonOf(visit, user?.id) && (
                        <p className="mt-3">{reasonOf(visit, user?.id)}</p>
                      )}
                      {index === 0 && visit.station !== 'WAITING_VITALS' && (
                        <VitalTiles
                          vitals={visit.vitals}
                          unusual={visit.unusualVitals}
                          className="mt-3"
                        />
                      )}
                    </Surface>
                  ))}
                </ul>
              ) : (
                <Surface as="p" className="text-muted-foreground">
                  {t('none')}
                </Surface>
              )
            }
          </DataState>
        </section>

        <div className="grid gap-5">
          <Panel title={t('tests.title')}>
            {!atTests.length && <p className="text-muted-foreground">{t('tests.none')}</p>}
            <ul className="divide-y divide-border">
              {atTests.map((visit) => (
                <li key={visit.id} className="grid gap-2 py-3 first:pt-0 last:pb-0">
                  <p className="font-semibold">
                    {visit.patientProfile.fullName}
                    <span className="ml-2 font-normal text-muted-foreground">
                      {visit.code.split('-').at(-1)}
                    </span>
                  </p>
                  {visit.orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p>{order.serviceName}</p>
                        <StatusBadge kind="progress" status={orderStep(order)} />
                      </div>
                      {order.progress === 'ORDERED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-label={t('tests.withdrawLabel', { name: order.serviceName })}
                          onClick={() => setDialog({ kind: 'withdraw', order })}
                        >
                          {t('tests.withdraw')}
                        </Button>
                      )}
                    </div>
                  ))}
                  {visit.orders.some(({ progress }) => progress === 'APPROVED') && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="justify-self-start"
                      disabled={isBusy || !!current}
                      title={current ? t('busy') : t('tests.earlyText')}
                      onClick={() => enter(visit, { early: true })}
                    >
                      {t('tests.early')}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
          {away.length > 0 && (
            <Panel title={t('away.title')}>
              <ul className="divide-y divide-border">
                {away.map((visit) => (
                  <li
                    key={visit.id}
                    className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{visit.patientProfile.fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        {doctorName(visit.currentDoctor.fullName)}
                      </p>
                    </div>
                    {visit.doctors.some(
                      ({ doctorId, status }) =>
                        doctorId === visit.currentDoctorId && status === 'WAITING',
                    ) && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setDialog({ kind: 'drop', visit })}
                      >
                        {t('away.drop')}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {dialog?.kind === 'urgent' && current && (
        <FormDialog
          isOpen
          isDestructive
          onOpenChange={(isOpen) => !isOpen && closeDialog()}
          title={t('urgent.title')}
          description={`${dialog.visit.patientProfile.fullName}. ${t('urgent.text', { name: current.patientProfile.fullName })}`}
          submitLabel={t('urgent.take')}
          isBusy={isBusy}
          onSubmit={() => enter(dialog.visit, { pause: current })}
        />
      )}
      {dialog?.kind === 'withdraw' && (
        <WithdrawDialog order={dialog.order} onClose={closeDialog} onDone={finish} />
      )}
      {dialog?.kind === 'drop' && (
        <DropReferralDialog
          visit={dialog.visit}
          invited={dialog.visit.doctors.find(
            ({ doctorId }) => doctorId === dialog.visit.currentDoctorId,
          )!}
          onClose={closeDialog}
          onDone={finish}
        />
      )}
      {dialog?.kind === 'late' && (
        <LateDialog result={dialog.result} onClose={closeDialog} onDone={finish} />
      )}
      {dialog?.kind === 'answer' && (
        <AnswerDialog
          visit={dialog.visit}
          question={dialog.question}
          onClose={closeDialog}
          onDone={finish}
        />
      )}
    </StaffPage>
  );
}

/** The patient has gone: the doctor explains the result in writing. */
function LateDialog({
  result,
  onClose,
  onDone,
}: {
  result: LateResult;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('doctorDesk.late');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ explanation: result.explanation ?? '' });
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('dialog')}
      description={`${result.visit.patientProfile.fullName}, ${result.serviceName}`}
      submitLabel={tCare('save')}
      isBusy={isBusy}
      blocked={form.explanation.trim().length < 5 && tCare('tooShort', { min: 5 })}
      onSubmit={() =>
        run(
          async () => {
            await orderWorkApi.explain(result.id, form.explanation.trim());
            await visitsApi.seen(result.id);
          },
          { done: t('done'), then: onDone },
        )
      }
    >
      <TextField
        label={t('explain')}
        hint={t('explainHint')}
        rows={3}
        value={form.explanation}
        onValueChange={(explanation) => set({ explanation })}
        maxLength={2000}
        autoFocus
      />
    </FormDialog>
  );
}

function AnswerDialog({
  visit,
  question,
  onClose,
  onDone,
}: {
  visit: BoardVisit;
  question: MedicineQuestion;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('doctorDesk.medicine');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [answer, setAnswer] = useState('');
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { medicine: question.medicineName, name: visit.patientProfile.fullName })}
      description={question.question}
      submitLabel={t('answer')}
      isBusy={isBusy}
      blocked={answer.trim().length < 3 && tCare('tooShort', { min: 3 })}
      onSubmit={() =>
        run(() => visitsApi.answerAboutMedicine(visit.id, question.id, answer.trim()), {
          done: t('answered'),
          then: onDone,
        })
      }
    >
      <TextField
        label={t('yourAnswer')}
        rows={2}
        value={answer}
        onValueChange={setAnswer}
        maxLength={500}
        autoFocus
      />
    </FormDialog>
  );
}
