'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { DotsThreeIcon, PlusIcon, TelevisionIcon } from '@phosphor-icons/react';
import { SelectBox } from '@/components/core/SelectBox';
import { CountTabs } from '@/components/core/CountTabs';
import { Facts } from '@/components/core/Facts';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Person, PriorityBadge } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { VisitTrack } from '@/components/clinic/VisitTrack';
import { WaitTime } from '@/components/clinic/WaitTime';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { SearchBox } from '@/components/core/SearchBox';
import { appointmentsApi, type Appointment } from '@/features/appointments/api/appointments';
import { MoveDialog } from '@/features/appointments/components/AppointmentDialogs';
import { boardsApi } from '@/features/visits/api/boards';
import { ScreensDialog } from '@/features/display/components/ScreensDialog';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { minutesSince, useNow } from '@/hooks/useNow';
import { Link } from '@/i18n/navigation';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { matchesText } from '@/lib/utils/search-text';
import type { BoardVisit, VisitDoctor, VisitPatient } from '@/types';
import { CheckInDialog } from '../components/CheckInDialog';
import {
  ChangeDoctorDialog,
  DropReferralDialog,
  LeaveDialog,
  NoShowDialog,
  ReferDialog,
} from '../components/DeskDialogs';
import { StationBoard } from '../components/StationBoard';
import { VisitBadges, VisitStatusBadge } from '../components/VisitBadges';
import { canStillLeave, isHere, visitStep, trackOf } from '../utils/visit-step';

/** Somebody who is here, or somebody who is expected. */
type Row = { id: string; patient: VisitPatient; doctor: { id: string; fullName: string } } & (
  { visit: BoardVisit; appointment?: undefined } | { appointment: Appointment; visit?: undefined }
);

const TABS = ['all', 'coming', 'waiting', 'withDoctor', 'diagnostics', 'leaving', 'done'] as const;
type Tab = (typeof TABS)[number];

function tabOf(row: Row): Exclude<Tab, 'all'> {
  if (!row.visit) return 'coming';
  if (!isHere(row.visit)) return 'done';
  switch (visitStep(row.visit)) {
    case 'PAYMENT':
    case 'VITALS':
    case 'WAITING':
      return 'waiting';
    case 'IN_CONSULTATION':
      return 'withDoctor';
    case 'DIAGNOSTICS':
    case 'CONCLUSION':
      return 'diagnostics';
    case 'DUE':
      return row.visit.station === 'DIAGNOSTICS' ? 'diagnostics' : 'leaving';
    case 'PHARMACY':
      return 'leaving';
    default:
      return 'done';
  }
}

type Dialog =
  | { kind: 'checkIn'; appointment?: Appointment }
  | { kind: 'screens' }
  | { kind: 'move' | 'noShow'; appointment: Appointment }
  | { kind: 'leave' | 'change' | 'refer'; visit: BoardVisit }
  | { kind: 'drop'; visit: BoardVisit; invited: VisitDoctor };

const minutesOfDay = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export default function ReceptionPage() {
  const t = useTranslations('reception');
  const tCare = useTranslations('care');
  const format = useFormat();
  const doctorName = useDoctorName();
  const now = useNow();
  const user = useAuthStore((state) => state.user);
  const { run } = useAction();
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [doctorId, setDoctorId] = useState('any');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const closeDialog = () => setDialog(null);

  const mayBook = !!user && can(user, 'appointment.manage');
  const mayCollect = !!user && can(user, 'payment.collect');
  const board = useBoard(async () => {
    const today = getClinicDateString();
    const [visits, calendar] = await Promise.all([
      boardsApi.day(),
      mayBook ? appointmentsApi.calendar(today) : null,
    ]);
    const names = new Map<string, string>([
      ...visits.flatMap(({ doctors: list }) =>
        list.map(({ doctor }) => [doctor.id, doctor.fullName] as const),
      ),
      ...(calendar?.doctors.map(({ id, fullName }) => [id, fullName] as const) ?? []),
    ]);
    return {
      visits,
      coming: (calendar?.bookings ?? [])
        .filter(({ appointment }) => appointment === 'BOOKED')
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
      doctors: [...names].map(([id, fullName]) => ({ id, fullName })),
    };
  }, [mayBook]);
  const doctors = board.data?.doctors ?? [];

  const rows = useMemo<Row[]>(
    () => [
      ...(board.data?.visits ?? []).map((visit) => ({
        id: visit.id,
        patient: visit.patientProfile,
        doctor: visit.currentDoctor ?? visit.doctor,
        visit,
      })),
      ...(board.data?.coming ?? []).map((appointment) => ({
        id: appointment.id,
        patient: appointment.patientProfile,
        doctor: board.data?.doctors.find(({ id }) => id === appointment.doctorId) ?? {
          id: appointment.doctorId,
          fullName: '',
        },
        appointment,
      })),
    ],
    [board.data],
  );

  const inTab = (row: Row, which: Tab) =>
    which === 'all' ? !!row.visit && tabOf(row) !== 'done' : tabOf(row) === which;
  const shown = rows.filter(
    (row) =>
      inTab(row, tab) &&
      (doctorId === 'any' || row.doctor.id === doctorId) &&
      matchesText(
        [
          row.visit?.code ?? row.appointment?.bookingCode,
          row.patient.fullName,
          row.patient.phone,
        ].join(' '),
        query,
      ),
  );
  const selected = rows.find(({ id }) => id === selectedId);

  const [hour, minute] = format.time(new Date(now)).match(/\d+/g)?.map(Number) ?? [0, 0];
  const isLate = ({ startTime }: Appointment) => hour * 60 + minute > minutesOfDay(startTime);
  const reasonOf = (row: Row) =>
    row.visit
      ? (row.visit.booking?.patientNotes ?? row.visit.patientNotes)
      : row.appointment.patientNotes;

  const setPriority = (visit: BoardVisit, change: { urgent?: boolean; pregnant?: boolean }) =>
    run(() => visitsApi.setPriority(visit.id, change), {
      done: t('priorityDone'),
      then: () => void board.reload(),
    });

  const menuOf = (row: Row) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${tCare('more')}: ${row.patient.fullName}`}
        >
          <Icon icon={DotsThreeIcon} size={20} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/staff/patients?id=${row.patient.id}`}>{t('menu.record')}</Link>
        </DropdownMenuItem>
        {row.appointment && (
          <>
            <DropdownMenuItem
              onSelect={() => setDialog({ kind: 'move', appointment: row.appointment })}
            >
              {t('menu.move')}
            </DropdownMenuItem>
            {isLate(row.appointment) && (
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDialog({ kind: 'noShow', appointment: row.appointment })}
              >
                {t('menu.noShow')}
              </DropdownMenuItem>
            )}
          </>
        )}
        {row.visit && canStillLeave(row.visit) && (
          <>
            {mayCollect && row.visit.owes && (
              <DropdownMenuItem asChild>
                <Link href={`/staff/cashier?visit=${row.visit.id}`}>{t('menu.cashier')}</Link>
              </DropdownMenuItem>
            )}
            {!row.visit.signedAt && (
              <>
                <DropdownMenuItem onSelect={() => setDialog({ kind: 'refer', visit: row.visit })}>
                  {t('menu.refer')}
                </DropdownMenuItem>
                {row.visit.doctors
                  .filter(({ role, status }) => role === 'INVITED' && status === 'WAITING')
                  .map((invited) => (
                    <DropdownMenuItem
                      key={invited.doctorId}
                      onSelect={() => setDialog({ kind: 'drop', visit: row.visit, invited })}
                    >
                      {t('menu.unrefer', { doctor: doctorName(invited.doctor.fullName) })}
                    </DropdownMenuItem>
                  ))}
                {!row.visit.seenAt && (
                  <DropdownMenuItem
                    onSelect={() => setDialog({ kind: 'change', visit: row.visit })}
                  >
                    {t('menu.changeDoctor')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onSelect={() => void setPriority(row.visit, { urgent: !row.visit.urgent })}
                >
                  {t(row.visit.urgent ? 'menu.notUrgent' : 'menu.urgent')}
                </DropdownMenuItem>
                {row.patient.gender === 'FEMALE' && !row.visit.pregnant && (
                  <DropdownMenuItem
                    onSelect={() => void setPriority(row.visit, { pregnant: true })}
                  >
                    {t('menu.pregnant')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDialog({ kind: 'leave', visit: row.visit })}
                >
                  {t('menu.leave')}
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const columns: Column<Row>[] = [
    {
      key: 'number',
      header: tCare('columns.number'),
      className: 'font-semibold whitespace-nowrap',
      cell: (row) => row.visit?.code.split('-').at(-1) ?? row.appointment?.startTime,
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: (row) => (
        <Person patient={row.patient} withBirth={false}>
          {row.visit && <PriorityBadge {...row.visit} />}
          {row.appointment?.serviceRequest && <Badge>{t('booked')}</Badge>}
        </Person>
      ),
    },
    {
      key: 'reason',
      header: tCare('columns.reason'),
      className: 'max-w-56 truncate max-xl:hidden',
      cell: (row) => reasonOf(row),
    },
    {
      key: 'doctor',
      header: tCare('columns.doctor'),
      className: '@max-2xl:hidden',
      cell: (row) => doctorName(row.doctor.fullName),
    },
    {
      key: 'status',
      header: tCare('columns.status'),
      cell: (row) =>
        row.visit ? (
          <VisitStatusBadge visit={row.visit} />
        ) : (
          <StatusBadge kind="appointment" status="BOOKED" />
        ),
    },
    {
      key: 'waited',
      header: tCare('columns.waited'),
      cell: (row) => {
        if (row.appointment)
          return isLate(row.appointment) && <Badge variant="warn">{t('lateFor')}</Badge>;
        return (
          tabOf(row) !== 'done' && <WaitTime minutes={minutesSince(row.visit.stationSince, now)} />
        );
      },
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (row) => (
        <span className="inline-flex items-center gap-1">
          {row.appointment && (
            <Button
              size="sm"
              onClick={() => setDialog({ kind: 'checkIn', appointment: row.appointment })}
            >
              {t('checkIn')}
            </Button>
          )}
          {menuOf(row)}
        </span>
      ),
    },
  ];

  return (
    <StaffPage
      title={t('title')}
      subtitle={`${format.longDate(getClinicDateString())}, ${format.time(new Date(now))}`}
      actions={
        <>
          <Button variant="secondary" onClick={() => setDialog({ kind: 'screens' })}>
            <Icon icon={TelevisionIcon} size={18} />
            {t('screens.open')}
          </Button>
          <Button onClick={() => setDialog({ kind: 'checkIn' })}>
            <Icon icon={PlusIcon} size={18} />
            {t('checkInNew')}
          </Button>
        </>
      }
    >
      <StationBoard visits={board.data?.visits ?? []} />
      <CountTabs
        label={t('title')}
        value={tab}
        onValueChange={setTab}
        tabs={TABS.map((value) => ({
          value,
          label: t(`tabs.${value}`),
          count: rows.filter((row) => inTab(row, value)).length,
        }))}
      >
        <div className="flex flex-wrap gap-2">
          <SearchBox
            label={t('search')}
            value={query}
            onValueChange={setQuery}
            className="min-w-56 flex-1 sm:max-w-xs"
          />
          <SelectBox
            aria-label={tCare('pickDoctor')}
            value={doctorId}
            onValueChange={setDoctorId}
            options={[
              { value: 'any', label: t('anyDoctor') },
              ...doctors.map(({ id, fullName }) => ({ value: id, label: doctorName(fullName) })),
            ]}
            className="w-52"
          />
        </div>
        <div className="flex items-start gap-5">
          <Panel isFlush className="min-w-0 flex-1">
            <DataState {...board} onRetry={board.reload}>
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
                  patient={selected.patient}
                  code={selected.visit?.code ?? selected.appointment?.bookingCode}
                  withBirth={false}
                  withAvatar
                />
                <div className="flex flex-wrap gap-1.5">
                  {selected.visit ? (
                    <VisitBadges visit={selected.visit} />
                  ) : (
                    <StatusBadge kind="appointment" status="BOOKED" />
                  )}
                </div>
                <Facts
                  facts={[
                    [tCare('facts.code'), selected.patient.patientCode],
                    [
                      tCare('facts.born'),
                      selected.patient.dateOfBirth && format.date(selected.patient.dateOfBirth),
                    ],
                    [tCare('facts.phone'), selected.patient.phone],
                    [tCare('facts.doctor'), doctorName(selected.doctor.fullName)],
                    [
                      t('alsoSees'),
                      selected.visit?.doctors
                        .filter((d) => d.doctorId !== selected.doctor.id)
                        .map(({ doctor }) => doctorName(doctor.fullName))
                        .join(', '),
                    ],
                    [tCare('facts.reason'), reasonOf(selected)],
                    [
                      tCare('facts.appointment'),
                      selected.appointment?.startTime ??
                        selected.visit?.booking?.startTime ??
                        t('walkIn'),
                    ],
                    [
                      tCare('facts.arrived'),
                      selected.visit && format.time(selected.visit.arrivedAt),
                    ],
                  ]}
                />
                {selected.visit && selected.visit.status !== 'LEFT_EARLY' && (
                  <VisitTrack
                    {...trackOf(selected.visit)}
                    direction="vertical"
                    className="border-t border-border pt-4"
                  />
                )}
                <div className="flex flex-wrap gap-2 border-t border-border pt-4 empty:hidden *:flex-1">
                  {selected.appointment && (
                    <Button
                      onClick={() =>
                        setDialog({ kind: 'checkIn', appointment: selected.appointment })
                      }
                    >
                      {t('checkIn')}
                    </Button>
                  )}
                  {selected.visit?.owes && mayCollect && isHere(selected.visit) && (
                    <Button asChild>
                      <Link href={`/staff/cashier?visit=${selected.visit.id}`}>
                        {t('menu.cashier')}
                      </Link>
                    </Button>
                  )}
                  {selected.visit && canStillLeave(selected.visit) && !selected.visit.signedAt && (
                    <Button
                      variant="secondary-danger"
                      onClick={() => setDialog({ kind: 'leave', visit: selected.visit })}
                    >
                      {t('menu.leave')}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </SidePanel>
        </div>
      </CountTabs>

      {dialog?.kind === 'screens' && <ScreensDialog onClose={closeDialog} />}
      {dialog?.kind === 'checkIn' && (
        <CheckInDialog
          appointment={dialog.appointment}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
      {dialog?.kind === 'move' && (
        <MoveDialog
          appointment={{
            ...dialog.appointment,
            patientName: dialog.appointment.patientProfile.fullName,
          }}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
      {dialog?.kind === 'noShow' && (
        <NoShowDialog
          appointment={dialog.appointment}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
      {dialog?.kind === 'leave' && (
        <LeaveDialog visit={dialog.visit} onClose={closeDialog} onDone={board.reload} />
      )}
      {dialog?.kind === 'change' && (
        <ChangeDoctorDialog visit={dialog.visit} onClose={closeDialog} onDone={board.reload} />
      )}
      {dialog?.kind === 'refer' && (
        <ReferDialog visit={dialog.visit} onClose={closeDialog} onDone={board.reload} />
      )}
      {dialog?.kind === 'drop' && (
        <DropReferralDialog
          visit={dialog.visit}
          invited={dialog.invited}
          onClose={closeDialog}
          onDone={board.reload}
        />
      )}
    </StaffPage>
  );
}
