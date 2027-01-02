'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { PlainButton } from '@/components/core/PlainButton';
import { DayCalendar } from '@/components/core/DayCalendar';
import { DayStepper } from '@/components/core/DayStepper';
import { Facts } from '@/components/core/Facts';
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
import { patientsDeskApi } from '@/features/patients/api/patients-desk';
import { NoShowDialog } from '@/features/visits/components/DeskDialogs';
import { useApiData } from '@/hooks/useApiData';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNow } from '@/hooks/useNow';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { appointmentsApi, type Appointment, type CalendarDoctor } from '../api/appointments';
import { CancelDialog, MoveDialog } from '../components/AppointmentDialogs';
import { BookDialog } from '../components/BookDialog';
import { addDays, DAY_END, DAY_START, mustMove, restsOf, toMinutes } from '../utils/day-plan';

const LATE_AFTER = 15;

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
  const bookings = [...(board.data?.bookings ?? [])].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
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

  const entryOf = (booking: Appointment) => {
    const alert = alertOf(
      booking,
      doctors.find(({ id }) => id === booking.doctorId),
    );
    return {
      id: booking.id,
      columnId: booking.doctorId,
      start: toMinutes(booking.startTime),
      title: `${booking.startTime} ${booking.patientProfile.fullName}`,
      note: [
        alert,
        booking.serviceRequest?.status === 'WAITING' && t('unconfirmed'),
        booking.serviceRequest && t('requested'),
        booking.patientNotes,
      ]
        .filter(Boolean)
        .join('. '),
      tone:
        booking.appointment !== 'BOOKED'
          ? ('quiet' as const)
          : alert
            ? ('warn' as const)
            : undefined,
    };
  };

  return (
    <StaffPage
      title={t('title')}
      subtitle={`${format.longDate(day)}, ${t('subtitle', { count: live.length })}`}
      actions={
        <>
          <DayStepper
            value={day}
            onValueChange={goTo}
            previous={addDays(day, -1)}
            next={addDays(day, 1)}
            labels={{ day: t('day'), previous: t('previous'), next: t('next') }}
          />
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
                          <PlainButton
                            onClick={() => setSelectedId(booking.id)}
                            className="flex w-full items-start gap-3 px-4 py-3.5 -outline-offset-2!"
                          >
                            <span className="w-12 font-semibold">{booking.startTime}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold">
                                {booking.patientProfile.fullName}
                              </span>
                              <span className="block text-sm text-muted-foreground">
                                {[doctorName(doctor?.fullName), booking.patientNotes]
                                  .filter(Boolean)
                                  .join('. ')}
                              </span>
                            </span>
                            {alert ? (
                              <Badge variant="warn">{alert}</Badge>
                            ) : (
                              <StatusBadge kind="appointment" status={booking.appointment} />
                            )}
                          </PlainButton>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyState title={t('none')} />
                )
              ) : (
                <DayCalendar
                  label={t('grid')}
                  columns={doctors.map((doctor) => ({
                    id: doctor.id,
                    title: doctorName(doctor.fullName),
                    subtitle: specialty(doctor.doctorProfile?.specialties[0]),
                    closed: restsOf(doctor, day).map(({ from, to, why }) => ({
                      from,
                      to,
                      label: t(why),
                    })),
                  }))}
                  entries={live.map(entryOf)}
                  dayStart={DAY_START}
                  dayEnd={DAY_END}
                  now={clock}
                  selectedId={selectedId}
                  onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
                />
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
              <Person
                patient={selected.patientProfile}
                code={selected.bookingCode}
                withBirth={false}
                withAvatar
              />
              <StatusBadge
                kind="appointment"
                status={selected.appointment}
                className="justify-self-start"
              />
              <Facts
                facts={[
                  [
                    tCare('facts.appointment'),
                    `${selected.startTime}, ${format.date(selected.bookingDate)}`,
                  ],
                  [
                    tCare('facts.doctor'),
                    doctorName(doctors.find(({ id }) => id === selected.doctorId)?.fullName),
                  ],
                  [tCare('facts.phone'), selected.patientProfile.phone],
                  [tCare('facts.reason'), selected.patientNotes],
                ]}
              />
              {selected.appointment === 'BOOKED' && (
                <div className="flex flex-wrap gap-2 border-t border-border pt-4 *:flex-1">
                  <Button onClick={() => setDialog({ kind: 'move', appointment: selected })}>
                    {tMenu('move')}
                  </Button>
                  {day <= today && (
                    <Button
                      variant="secondary"
                      onClick={() => setDialog({ kind: 'noShow', appointment: selected })}
                    >
                      {tMenu('noShow')}
                    </Button>
                  )}
                  <Button
                    variant="secondary-danger"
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
      {(dialog?.kind === 'move' || dialog?.kind === 'cancel') &&
        (() => {
          const props = {
            appointment: {
              ...dialog.appointment,
              patientName: dialog.appointment.patientProfile.fullName,
            },
            onClose: closeDialog,
            onDone: () => void board.reload(),
          };
          return dialog.kind === 'move' ? <MoveDialog {...props} /> : <CancelDialog {...props} />;
        })()}
      {dialog?.kind === 'noShow' && (
        <NoShowDialog
          appointment={dialog.appointment}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
    </StaffPage>
  );
}
