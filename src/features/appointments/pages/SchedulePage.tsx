'use client';

import { Fragment, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { Stepper } from '@/components/core/Stepper';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { cn } from '@/lib/utils';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import {
  appointmentsApi,
  type Appointment,
  type CalendarDoctor,
  type DayPart,
} from '../api/appointments';
import { leavesApi, type Leave } from '../api/leaves';
import { MoveDialog } from '../components/AppointmentDialogs';
import { HoursForm } from '../components/HoursForm';
import { LeaveForm } from '../components/LeaveForm';
import { addDays, mustMove, restsOf, toMinutes, weekdayOf } from '../utils/day-plan';

const NOON = 12 * 60;
const PARTS: { part: DayPart; span: readonly [number, number] }[] = [
  { part: 'MORNING', span: [6 * 60, NOON] },
  { part: 'AFTERNOON', span: [NOON, 21 * 60] },
];
const DAYS_AHEAD = 60;

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** What is left of one half day once the breaks and the leave are taken out. */
function workIn(doctor: CalendarDoctor, day: string, span: readonly [number, number]) {
  const rests = restsOf(doctor, day, span);
  let from = span[0];
  let to = span[1];
  for (const rest of rests) {
    if (rest.from <= from) from = Math.max(from, rest.to);
    if (rest.to >= to) to = Math.min(to, rest.from);
  }
  return {
    hours: to > from ? `${clock(from)} - ${clock(to)}` : null,
    isAway: rests.some(({ why }) => why === 'off'),
  };
}

const mondayOf = (day: string) =>
  addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));

export default function SchedulePage() {
  const t = useTranslations('rota');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialty = useSpecialtyName();
  const user = useAuthStore((state) => state.user);
  const { run, isBusy } = useAction();
  const today = getClinicDateString();
  const [monday, setMonday] = useState(mondayOf(today));
  const [refusal, setRefusal] = useState('');
  const [dialog, setDialog] = useState<
    | { kind: 'leave' }
    | { kind: 'hours'; doctor: CalendarDoctor }
    | { kind: 'refuse'; leave: Leave }
    | { kind: 'move'; appointment: Appointment }
    | null
  >(null);
  const closeDialog = () => setDialog(null);

  const isOwner = !!user && can(user, 'timeoff.approve');
  const isDesk = !!user && can(user, 'appointment.manage');
  const isDoctor = !!user && can(user, 'visit.examine');
  const days = Array.from({ length: 6 }, (_, index) => addDays(monday, index));

  const week = useBoard(() => appointmentsApi.calendar(monday, days[5]), [monday]);
  const coming = useBoard(async () => {
    const [calendar, leaves] = await Promise.all([
      appointmentsApi.calendar(today, addDays(today, DAYS_AHEAD)),
      leavesApi.list(),
    ]);
    return { ...calendar, leaves };
  });
  const reload = () => {
    void week.reload();
    void coming.reload();
  };

  const doctors = [...(week.data?.doctors ?? [])].sort(
    (a, b) => Number(b.id === user?.id) - Number(a.id === user?.id),
  );
  const toMove = (coming.data?.bookings ?? []).filter((booking) => {
    const doctor = coming.data?.doctors.find(({ id }) => id === booking.doctorId);
    return (
      booking.appointment === 'BOOKED' &&
      !!doctor &&
      mustMove(restsOf(doctor, booking.bookingDate.slice(0, 10)), booking.startTime) &&
      (isOwner || isDesk || booking.doctorId === user?.id)
    );
  });
  const leaves = (coming.data?.leaves ?? []).filter(
    ({ toDate, status, doctorId }) =>
      toDate.slice(0, 10) >= today &&
      (isOwner || !doctorId || doctorId === user?.id || (isDesk && status === 'APPROVED')),
  );

  const bookedIn = (doctorId: string, day: string, [from, to]: readonly [number, number]) =>
    (week.data?.bookings ?? []).filter(
      (booking) =>
        booking.doctorId === doctorId &&
        booking.bookingDate.slice(0, 10) === day &&
        (booking.appointment === 'BOOKED' || booking.appointment === 'ARRIVED') &&
        toMinutes(booking.startTime) >= from &&
        toMinutes(booking.startTime) < to,
    ).length;

  const cell = (doctor: CalendarDoctor, day: string, { part, span }: (typeof PARTS)[number]) => {
    const { hours, isAway } = workIn(doctor, day, span);
    const count = bookedIn(doctor.id, day, span);
    return (
      <div
        key={part}
        className={cn(
          'rounded-xl px-2.5 py-2 text-sm',
          hours
            ? 'bg-live-soft text-live'
            : isAway
              ? 'bg-warn-soft text-warn'
              : 'bg-muted text-muted-foreground',
        )}
      >
        <span className="block font-semibold whitespace-nowrap">
          {hours ?? t(isAway ? 'away' : 'notWorking')}
        </span>
        <span className="block">
          {t(`part.${part}`)}
          {count > 0 && `, ${t('booked', { count })}`}
        </span>
      </div>
    );
  };

  const period = ({ fromDate, toDate, part }: Leave) =>
    [
      fromDate.slice(0, 10) === toDate.slice(0, 10)
        ? format.date(fromDate)
        : t('week', { from: format.date(fromDate), to: format.date(toDate) }),
      part && t(`part.${part}`).toLowerCase(),
    ]
      .filter(Boolean)
      .join(', ');

  return (
    <StaffPage
      title={t('title')}
      subtitle={t('subtitle')}
      actions={
        (isOwner || isDoctor) && (
          <Button onClick={() => setDialog({ kind: 'leave' })}>
            <Icon icon={PlusIcon} size={18} />
            {t(isOwner ? 'add' : 'ask')}
          </Button>
        )
      }
    >
      <Panel
        title={t('week', { from: format.dayMonth(days[0]), to: format.date(days[5]) })}
        actions={
          <Stepper
            labels={{ previous: t('previous'), next: t('next') }}
            onPrevious={() => setMonday(addDays(monday, -7))}
            onNext={() => setMonday(addDays(monday, 7))}
          >
            <Button
              variant="secondary"
              size="sm"
              disabled={monday === mondayOf(today)}
              onClick={() => setMonday(mondayOf(today))}
            >
              {t('thisWeek')}
            </Button>
          </Stepper>
        }
      >
        <DataState {...week} onRetry={week.reload}>
          {() => (
            <div className="grid gap-x-2 gap-y-3 lg:grid-cols-[210px_repeat(6,minmax(0,1fr))]">
              <span className="max-lg:hidden" />
              {days.map((day) => (
                <p
                  key={day}
                  className={cn(
                    'px-1 text-sm max-lg:hidden',
                    day === today && 'font-semibold text-primary',
                  )}
                >
                  {t(`days.${weekdayOf(day)}`)}
                  <span className="block text-base font-semibold">{format.dayMonth(day)}</span>
                </p>
              ))}
              {doctors.map((doctor) => (
                <Fragment key={doctor.id}>
                  <div className="flex items-start gap-3 border-t border-border pt-3">
                    <Avatar name={doctor.fullName} size="sm" />
                    <div className="min-w-0">
                      <h3 className="font-semibold">{doctorName(doctor.fullName)}</h3>
                      <p className="text-sm text-muted-foreground">
                        {specialty(doctor.doctorProfile?.specialties[0])}
                      </p>
                      {isOwner && (
                        <Button
                          variant="link"
                          size="sm"
                          className="h-auto px-0 py-1"
                          aria-label={t('editOf', { doctor: doctorName(doctor.fullName) })}
                          onClick={() => setDialog({ kind: 'hours', doctor })}
                        >
                          {t('edit')}
                        </Button>
                      )}
                    </div>
                  </div>
                  {days.map((day) => (
                    <div
                      key={day}
                      className="grid content-start gap-1.5 border-t border-border pt-3 max-lg:grid-cols-[84px_1fr_1fr] max-lg:items-center max-lg:border-0 max-lg:pt-0"
                    >
                      <span
                        className={cn(
                          'text-sm lg:sr-only',
                          day === today && 'font-semibold text-primary',
                        )}
                      >
                        {format.weekday(day)} {format.dayMonth(day)}
                      </span>
                      {PARTS.map((part) => cell(doctor, day, part))}
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          )}
        </DataState>
      </Panel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title={t('toMove')}>
          <DataState {...coming} onRetry={coming.reload}>
            {() =>
              toMove.length ? (
                <ul className="divide-y divide-border">
                  {toMove.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold">
                          {booking.startTime}, {format.date(booking.bookingDate)}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {[
                            isDesk && booking.patientProfile.fullName,
                            isDesk && booking.patientProfile.phone,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </span>
                      {isDesk ? (
                        <Button
                          size="sm"
                          onClick={() => setDialog({ kind: 'move', appointment: booking })}
                        >
                          {t('move')}
                        </Button>
                      ) : (
                        <Badge variant="warn">{t('beingMoved')}</Badge>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">{t('noneToMove')}</p>
              )
            }
          </DataState>
        </Panel>

        <Panel title={t(isOwner ? 'leaves' : isDoctor ? 'myLeaves' : 'comingLeaves')}>
          <DataState {...coming} onRetry={coming.reload}>
            {() =>
              leaves.length ? (
                <ul className="divide-y divide-border">
                  {leaves.map((leave) => (
                    <li
                      key={leave.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold">
                          {leave.doctorId ? doctorName(leave.doctorName) : t('clinic')}
                        </span>
                        <span className="block text-sm text-muted-foreground">{period(leave)}</span>
                        {leave.reason && (
                          <span className="block text-sm text-muted-foreground">
                            {leave.reason}
                          </span>
                        )}
                        {isOwner && leave.status === 'PENDING' && !!leave.affected && (
                          <span className="block text-sm text-warn">
                            {t('affected', { count: leave.affected })}
                          </span>
                        )}
                        {leave.refuseReason && (
                          <span className="block text-sm text-muted-foreground">
                            {t('refusedBecause', { reason: leave.refuseReason })}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-2">
                        {leave.status === 'PENDING' && isOwner ? (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setRefusal('');
                                setDialog({ kind: 'refuse', leave });
                              }}
                            >
                              {t('refuse')}
                            </Button>
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                run(() => leavesApi.approve(leave.id), {
                                  done: t('approved'),
                                  then: reload,
                                })
                              }
                            >
                              {t('approve')}
                            </Button>
                          </>
                        ) : (
                          <>
                            <StatusBadge kind="leave" status={leave.status} />
                            {((leave.status === 'PENDING' && leave.isOwn) ||
                              (leave.status === 'APPROVED' && isOwner)) && (
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() =>
                                  run(() => leavesApi.withdraw(leave.id), {
                                    done: t('withdrawn'),
                                    then: reload,
                                  })
                                }
                              >
                                {t(isOwner ? 'drop' : 'withdraw')}
                              </Button>
                            )}
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">{t('noLeaves')}</p>
              )
            }
          </DataState>
        </Panel>
      </div>

      {dialog?.kind === 'leave' && user && (
        <LeaveForm
          mayChoose={isOwner}
          ownId={user.id}
          doctors={doctors}
          onClose={closeDialog}
          onDone={reload}
        />
      )}
      {dialog?.kind === 'hours' && (
        <HoursForm doctor={dialog.doctor} onClose={closeDialog} onDone={reload} />
      )}
      {dialog?.kind === 'move' && (
        <MoveDialog
          appointment={{
            ...dialog.appointment,
            patientName: dialog.appointment.patientProfile.fullName,
          }}
          onClose={closeDialog}
          onDone={reload}
        />
      )}
      {dialog?.kind === 'refuse' && (
        <FormDialog
          isOpen
          onOpenChange={closeDialog}
          title={t('refuseTitle')}
          description={`${dialog.leave.doctorId ? doctorName(dialog.leave.doctorName) : t('clinic')}, ${period(dialog.leave)}`}
          submitLabel={t('refuse')}
          isBusy={isBusy}
          blocked={refusal.trim().length < 3 && tCare('tooShort', { min: 3 })}
          onSubmit={() =>
            run(() => leavesApi.refuse(dialog.leave.id, refusal.trim()), {
              done: t('refused'),
              then: () => {
                closeDialog();
                reload();
              },
            })
          }
        >
          <TextField
            label={t('refuseReason')}
            value={refusal}
            onValueChange={setRefusal}
            maxLength={500}
          />
        </FormDialog>
      )}
    </StaffPage>
  );
}
