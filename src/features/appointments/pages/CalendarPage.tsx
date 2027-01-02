'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CaretLeftIcon, CaretRightIcon, PlusIcon } from '@phosphor-icons/react';
import { Facts } from '@/components/clinic/Facts';
import { Person } from '@/components/clinic/Person';
import { SidePanel } from '@/components/clinic/SidePanel';
import { Panel, StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataState } from '@/components/ui/data-state';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { patientsDeskApi } from '@/features/patients/api/patients-desk';
import { NoShowDialog } from '@/features/visits/components/DeskDialogs';
import { useApiData } from '@/hooks/useApiData';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNow } from '@/hooks/useNow';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { cn } from '@/lib/utils';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { appointmentsApi, type Appointment, type CalendarDoctor } from '../api/appointments';
import { CancelDialog, MoveDialog } from '../components/AppointmentDialogs';
import { BookDialog } from '../components/BookDialog';
import { addDays, DAY_END, DAY_START, mustMove, restsOf, toMinutes } from '../utils/day-plan';

const PX_PER_MINUTE = 1.7;
const LATE_AFTER = 15;
/** Two lines of text need this much, however short the appointment. */
const EVENT_HEIGHT = 48;
const top = (minutes: number) => (minutes - DAY_START) * PX_PER_MINUTE;
const HOURS = Array.from({ length: (DAY_END - DAY_START) / 60 }, (_, index) => DAY_START / 60 + index);

type Dialog = { kind: 'book' } | { kind: 'move' | 'cancel' | 'noShow'; appointment: Appointment };

export default function CalendarPage() {
  const t = useTranslations('appointments.calendar');
  const tCare = useTranslations('care');
  const tMenu = useTranslations('reception.menu');
  const tAppointments = useTranslations('appointments');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialty = useSpecialtyName();
  const params = useSearchParams();
  const today = getClinicDateString();
  const now = useNow();
  const isNarrow = useMediaQuery('(max-width: 899px)');
  const [day, setDay] = useState(params.get('day') ?? today);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const patientId = params.get('patient');
  const [dialog, setDialog] = useState<Dialog | null>(patientId ? { kind: 'book' } : null);
  const { data: patient } = useApiData(
    () => (patientId ? patientsDeskApi.get(patientId) : Promise.resolve(null)),
    null,
    [patientId],
  );
  const board = useBoard(() => appointmentsApi.calendar(day), [day]);
  const doctors = board.data?.doctors ?? [];
  const bookings = [...(board.data?.bookings ?? [])].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const live = bookings.filter(({ appointment }) => appointment !== 'CANCELLED');
  const selected = bookings.find(({ id }) => id === selectedId);
  const closeDialog = () => setDialog(null);
  const clock = day === today ? toMinutes(format.time(new Date(now))) : null;

  /** What needs attention, in words. */
  const alertOf = (booking: Appointment, doctor?: CalendarDoctor): string | null => {
    if (booking.appointment !== 'BOOKED') return null;
    if (doctor && mustMove(restsOf(doctor, day), booking.startTime)) return t('mustMove');
    const late = clock === null ? 0 : clock - toMinutes(booking.startTime);
    return late > LATE_AFTER ? t('late', { count: late }) : null;
  };

  const goTo = (next: string) => {
    if (!next) return;
    setDay(next);
    setSelectedId(null);
  };

  const event = (booking: Appointment, doctor: CalendarDoctor) => {
    const alert = alertOf(booking, doctor);
    const notes = [
      alert,
      booking.serviceRequest?.status === 'WAITING' && t('unconfirmed'),
      booking.serviceRequest && t('requested'),
      booking.patientNotes,
    ].filter(Boolean);
    return (
      <button
        key={booking.id}
        type="button"
        aria-pressed={booking.id === selectedId}
        onClick={() => setSelectedId(booking.id === selectedId ? null : booking.id)}
        style={{ top: top(toMinutes(booking.startTime)) + 1, height: EVENT_HEIGHT }}
        className={cn(
          'focus-ring absolute inset-x-1.5 overflow-hidden rounded-xl px-2.5 py-1 text-left text-sm',
          alert ? 'bg-warn-soft text-warn' : 'bg-live-soft text-live',
          booking.appointment !== 'BOOKED' && 'bg-fill text-muted-ink',
          booking.id === selectedId && 'outline-2 outline-ring',
        )}
      >
        <span className="block truncate font-semibold">
          {booking.startTime} {booking.patientProfile.fullName}
        </span>
        <span className="block truncate">{notes.join('. ')}</span>
      </button>
    );
  };

  return (
    <StaffPage
      title={t('title')}
      subtitle={`${format.longDate(day)}, ${t('subtitle', { count: live.length })}`}
      actions={
        <>
          <span className="flex items-center gap-1 max-sm:w-full max-sm:flex-none">
            <Button variant="ghost" size="icon" aria-label={t('previous')} onClick={() => goTo(addDays(day, -1))}>
              <Icon icon={CaretLeftIcon} size={18} />
            </Button>
            <Input type="date" aria-label={t('day')} value={day} onChange={(e) => goTo(e.target.value)} className="w-40 max-sm:flex-1" />
            <Button variant="ghost" size="icon" aria-label={t('next')} onClick={() => goTo(addDays(day, 1))}>
              <Icon icon={CaretRightIcon} size={18} />
            </Button>
          </span>
          {day !== today && (
            <Button variant="secondary" onClick={() => goTo(today)}>
              {t('today')}
            </Button>
          )}
          <Button onClick={() => setDialog({ kind: 'book' })}>
            <Icon icon={PlusIcon} size={18} />
            {t('book')}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-5">
        <Panel isFlush className="flex-1">
          <DataState {...board} onRetry={board.reload}>
            {() =>
              isNarrow ? (
                live.length ? (
                  <ul className="divide-y divide-border">
                    {live.map((booking) => {
                      const doctor = doctors.find(({ id }) => id === booking.doctorId);
                      const alert = alertOf(booking, doctor);
                      return (
                        <li key={booking.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(booking.id)}
                            className="focus-ring flex w-full items-start gap-3 px-4 py-3.5 text-left -outline-offset-2!"
                          >
                            <span className="w-12 font-semibold">{booking.startTime}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold">{booking.patientProfile.fullName}</span>
                              <span className="block text-sm text-muted-foreground">
                                {[doctorName(doctor?.fullName), booking.patientNotes].filter(Boolean).join('. ')}
                              </span>
                            </span>
                            {alert ? (
                              <Badge variant="warn">{alert}</Badge>
                            ) : (
                              <StatusBadge kind="appointment" status={booking.appointment} />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyState title={t('none')} />
                )
              ) : (
                <div
                  role="region"
                  aria-label={t('grid')}
                  tabIndex={0}
                  className="focus-ring max-h-[calc(100dvh-190px)] overflow-auto -outline-offset-2!"
                >
                  <div
                    className="grid min-w-fit"
                    style={{ gridTemplateColumns: `64px repeat(${doctors.length}, minmax(180px, 1fr))` }}
                  >
                    <div className="sticky top-0 left-0 z-3 bg-card" />
                    {doctors.map((doctor) => (
                      <div key={doctor.id} className="sticky top-0 z-2 border-b border-border bg-card px-3 py-3">
                        <h2 className="truncate font-semibold">{doctorName(doctor.fullName)}</h2>
                        <p className="truncate text-sm text-muted-foreground">
                          {specialty(doctor.doctorProfile?.specialties[0])}
                        </p>
                      </div>
                    ))}
                    <div className="sticky left-0 z-1 bg-card" style={{ height: top(DAY_END) }}>
                      {HOURS.map((hour) => (
                        <span
                          key={hour}
                          style={{ top: top(hour * 60) }}
                          className="absolute right-2.5 text-xs text-muted-foreground"
                        >
                          {String(hour).padStart(2, '0')}:00
                        </span>
                      ))}
                    </div>
                    {doctors.map((doctor) => (
                      <div key={doctor.id} className="relative border-l border-border">
                        {HOURS.map((hour) => (
                          <span
                            key={hour}
                            aria-hidden
                            style={{ top: top(hour * 60) }}
                            className="absolute inset-x-0 border-t border-border"
                          />
                        ))}
                        {restsOf(doctor, day).map(({ from, to, why }) => (
                          <span
                            key={from}
                            style={{ top: top(from), height: (to - from) * PX_PER_MINUTE }}
                            className="absolute inset-x-0 bg-muted px-3 py-2 text-xs text-muted-foreground"
                          >
                            {t(why)}
                          </span>
                        ))}
                        {clock !== null && clock > DAY_START && clock < DAY_END && (
                          <span
                            style={{ top: top(clock) }}
                            className="pointer-events-none absolute inset-x-0 z-1 border-t-2 border-destructive"
                          />
                        )}
                        {live.filter(({ doctorId }) => doctorId === doctor.id).map((booking) => event(booking, doctor))}
                      </div>
                    ))}
                  </div>
                </div>
              )
            }
          </DataState>
        </Panel>

        <SidePanel
          title={selected ? tAppointments('details', { code: selected.bookingCode }) : ''}
          isOpen={!!selected}
          onClose={() => setSelectedId(null)}
        >
          {selected && (
            <div className="grid gap-4">
              <Person patient={selected.patientProfile} code={selected.bookingCode} withBirth={false} withAvatar />
              <StatusBadge kind="appointment" status={selected.appointment} className="justify-self-start" />
              <Facts
                facts={[
                  [tCare('facts.appointment'), `${selected.startTime}, ${format.date(selected.bookingDate)}`],
                  [tCare('facts.doctor'), doctorName(doctors.find(({ id }) => id === selected.doctorId)?.fullName)],
                  [tCare('facts.phone'), selected.patientProfile.phone],
                  [tCare('facts.reason'), selected.patientNotes],
                ]}
              />
              {selected.appointment === 'BOOKED' && (
                <div className="flex flex-wrap gap-2 border-t border-border pt-4 *:flex-1">
                  <Button onClick={() => setDialog({ kind: 'move', appointment: selected })}>{tMenu('move')}</Button>
                  {day <= today && (
                    <Button variant="secondary" onClick={() => setDialog({ kind: 'noShow', appointment: selected })}>
                      {tMenu('noShow')}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    className="text-destructive"
                    onClick={() => setDialog({ kind: 'cancel', appointment: selected })}
                  >
                    {tAppointments('cancel.submit')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </SidePanel>
      </div>

      {dialog?.kind === 'book' && (!patientId || patient) && (
        <BookDialog
          patient={patient && { ...patient, lastVisit: null, oldCodes: [] }}
          start={{ date: day < today ? today : day, doctorId: params.get('doctor') ?? '' }}
          onClose={closeDialog}
          onDone={({ date }) => {
            goTo(date);
            void board.reload();
          }}
        />
      )}
      {(dialog?.kind === 'move' || dialog?.kind === 'cancel') && (() => {
        const props = {
          appointment: { ...dialog.appointment, patientName: dialog.appointment.patientProfile.fullName },
          onClose: closeDialog,
          onDone: () => void board.reload(),
        };
        return dialog.kind === 'move' ? <MoveDialog {...props} /> : <CancelDialog {...props} />;
      })()}
      {dialog?.kind === 'noShow' && (
        <NoShowDialog appointment={dialog.appointment} onClose={closeDialog} onDone={board.reload} />
      )}
    </StaffPage>
  );
}
