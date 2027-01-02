'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { askedPage } from '@/components/clinic/askedPage';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { SearchBox } from '@/components/core/SearchBox';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { ageOf } from '@/lib/utils/patient.utils';
import {
  patientsDeskApi,
  type DuplicatePair,
  type PatientFile,
  type PatientMerge,
  type PatientRow,
} from '../api/patients-desk';
import { MergeDialog } from '../components/desk/MergeDialog';
import { OnlineChecks } from '../components/desk/OnlineChecks';
import { PatientDialog } from '../components/desk/PatientDialog';
import { missingBasics, missingDetails } from '../utils/missing-details';

type Dialog =
  | { kind: 'new' }
  | { kind: 'edit'; file: PatientFile }
  | { kind: 'merge'; pair: DuplicatePair }
  | { kind: 'undo'; merge: PatientMerge };

const ADULT_AGE = 18;

function PatientsDeskPage({ asked }: { asked: string | null }) {
  const t = useTranslations('patientDesk');
  const tCare = useTranslations('care');
  const format = useFormat();
  const user = useAuthStore((state) => state.user);
  const mayMerge = !!user && can(user, 'patient.merge');
  const { run, isBusy } = useAction();
  const [query, setQuery] = useState('');
  const search = useDebounce(query.trim(), 300);
  const [selectedId, setSelectedId] = useState(asked);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const closeDialog = () => setDialog(null);

  const list = useApiData<PatientRow[]>(() => patientsDeskApi.search(search), [], [search]);
  const file = useApiData<PatientFile | null>(
    async () => (selectedId ? patientsDeskApi.get(selectedId) : null),
    null,
    [selectedId],
  );
  const pairs = useApiData<DuplicatePair[]>(
    async () => (mayMerge ? patientsDeskApi.duplicates() : []),
    [],
    [mayMerge],
  );
  const reload = () => {
    void list.refetch();
    void file.refetch();
    void pairs.refetch();
  };

  const columns: Column<PatientRow>[] = [
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: (row) => (
        <Person patient={row} code={row.patientCode}>
          {pairs.data.some(({ patients }) => patients.some(({ id }) => id === row.id)) && (
            <Badge variant="warn">{t('maybeTwice')}</Badge>
          )}
          {row.oldCodes.length > 0 && (
            <Badge>{`${t('file.oldCodes')}: ${row.oldCodes.join(', ')}`}</Badge>
          )}
        </Person>
      ),
    },
    {
      key: 'phone',
      header: tCare('columns.phone'),
      className: 'whitespace-nowrap',
      cell: ({ phone }) =>
        phone ?? <span className="text-muted-foreground">{tCare('noPhone')}</span>,
    },
    {
      key: 'profile',
      header: t('columns.profile'),
      cell: (row) => {
        const count = missingBasics(row).length;
        return count ? (
          <Badge variant="warn">{t('missing', { count })}</Badge>
        ) : (
          <Badge variant="done">{t('complete')}</Badge>
        );
      },
    },
    {
      key: 'lastVisit',
      header: t('columns.lastVisit'),
      className: 'max-lg:hidden',
      cell: ({ lastVisit }) =>
        lastVisit ? (
          format.date(lastVisit)
        ) : (
          <span className="text-muted-foreground">{t('neverVisited')}</span>
        ),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (row) => (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('view')}: ${row.fullName}`}
          onClick={() => setSelectedId(row.id)}
        >
          {t('view')}
        </Button>
      ),
    },
  ];

  return (
    <StaffPage
      title={t('title')}
      subtitle={t('subtitle', { count: list.data.length })}
      actions={
        <Button onClick={() => setDialog({ kind: 'new' })}>
          <Icon icon={PlusIcon} size={18} />
          {t('add')}
        </Button>
      }
    >
      {pairs.data.map((pair) => (
        <Notice
          key={pair.patients.map(({ id }) => id).join()}
          tone="warn"
          title={t('duplicates.maybe', { name: pair.patients[0].fullName })}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setDialog({ kind: 'merge', pair })}
            >
              {t('duplicates.compare')}
            </Button>
          }
        >
          {t(`duplicates.why.${pair.why}`)}:{' '}
          {pair.patients.map(({ patientCode }) => patientCode).join(', ')}
        </Notice>
      ))}
      <OnlineChecks onChanged={reload} />
      <SearchBox
        label={t('search')}
        value={query}
        onValueChange={setQuery}
        className="sm:max-w-md"
      />
      <div className="flex items-start gap-5">
        <Panel isFlush className="flex-1">
          <DataState
            {...list}
            isLoading={list.isLoading && !list.data.length}
            onRetry={list.refetch}
            empty={<EmptyState title={t('none')} />}
          >
            {(rows) => (
              <ListTable
                label={t('title')}
                columns={columns}
                rows={rows}
                selectedId={selectedId ?? undefined}
              />
            )}
          </DataState>
        </Panel>
        <SidePanel
          title={file.data?.fullName ?? t('title')}
          isOpen={!!selectedId}
          onClose={() => setSelectedId(null)}
        >
          <DataState {...file} onRetry={file.refetch}>
            {(patient) =>
              patient && (
                <PatientDetails
                  file={patient}
                  mayMerge={mayMerge}
                  mayRead={!!user && can(user, 'emr.read')}
                  onEdit={() => setDialog({ kind: 'edit', file: patient })}
                  onUndo={(merge) => setDialog({ kind: 'undo', merge })}
                />
              )
            }
          </DataState>
        </SidePanel>
      </div>

      {(dialog?.kind === 'new' || dialog?.kind === 'edit') && (
        <PatientDialog
          file={dialog.kind === 'edit' ? dialog.file : undefined}
          onClose={closeDialog}
          onSaved={({ id }) => {
            closeDialog();
            setSelectedId(id);
            reload();
          }}
        />
      )}
      {dialog?.kind === 'merge' && (
        <MergeDialog
          pair={dialog.pair}
          onClose={closeDialog}
          onDone={(keptId) => {
            closeDialog();
            if (keptId) setSelectedId(keptId);
            reload();
          }}
        />
      )}
      {dialog?.kind === 'undo' && (
        <FormDialog
          isOpen
          isDestructive
          onOpenChange={(isOpen) => !isOpen && closeDialog()}
          title={t('file.undoTitle', { code: dialog.merge.goneCode })}
          description={t('file.undoText')}
          submitLabel={t('file.undo')}
          isBusy={isBusy}
          onSubmit={() =>
            run(() => patientsDeskApi.undoMerge(dialog.merge.id), {
              done: t('file.undone'),
              then: () => {
                closeDialog();
                reload();
              },
            })
          }
        />
      )}
    </StaffPage>
  );
}

interface PatientDetailsProps {
  file: PatientFile;
  mayMerge: boolean;
  /** May open the medical record of a visit. */
  mayRead: boolean;
  onEdit: () => void;
  onUndo: (merge: PatientMerge) => void;
}

function PatientDetails({ file, mayMerge, mayRead, onEdit, onUndo }: PatientDetailsProps) {
  const t = useTranslations('patientDesk');
  const tCare = useTranslations('care');
  const tChannel = useTranslations('domain.channel');
  const format = useFormat();
  const doctorName = useDoctorName();
  const age = ageOf(file.dateOfBirth);
  const missing = missingDetails(file, !!age && (age.unit !== 'years' || age.count < ADULT_AGE));

  return (
    <div className="grid gap-5">
      <Person patient={file} code={file.patientCode} />
      {missing.length > 0 && (
        <Notice
          tone="warn"
          title={t('missingNote', {
            list: missing.map((name) => t(`missingFields.${name}`)).join(', '),
          })}
        />
      )}
      <Button variant="secondary" onClick={onEdit}>
        {t('editTitle')}
      </Button>
      <Facts
        facts={[
          [t('form.phone'), file.phone],
          [t('form.nationalId'), file.nationalId],
          [t('form.address'), file.address],
          [t('form.occupation'), file.occupation],
          [t('form.workplace'), file.workplace],
          [t('form.ethnicity'), file.ethnicity],
          [t('form.nationality'), file.nationality],
          [t('form.email'), file.email],
          [
            t('form.emergencyContactName'),
            [file.emergencyContactName, file.emergencyContactPhone].filter(Boolean).join(', '),
          ],
          [
            t('form.relatives'),
            file.relatives
              .map(({ fullName, phone }) => [fullName, phone].filter(Boolean).join(', '))
              .join('; '),
          ],
          [
            t('file.notice'),
            file.dataNoticeAt ? format.date(file.dataNoticeAt) : t('file.notGiven'),
          ],
          [
            t('file.reminders'),
            file.allowsReminders
              ? t('file.remindersBy', { channel: tChannel(file.messageChannel) })
              : tCare('no'),
          ],
          [t('file.statistics'), tCare(file.allowsStatistics ? 'yes' : 'no')],
        ]}
      />
      {file.bookings.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">{t('file.upcoming')}</h3>
          <ul className="grid gap-1.5">
            {file.bookings.map(({ id, bookingDate, startTime, doctor }) => (
              <li key={id}>
                {[format.date(bookingDate), startTime, doctor && doctorName(doctor.fullName)]
                  .filter(Boolean)
                  .join(', ')}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3 className="mb-2 font-semibold">{t('file.visits')}</h3>
        {!file.visits.length && <p className="text-muted-foreground">{t('file.noVisits')}</p>}
        <ul className="divide-y divide-border">
          {file.visits.map(({ id, visitDate, doctor }) => (
            <li key={id} className="flex items-center justify-between gap-2 py-2.5">
              <div>
                <p>{format.date(visitDate)}</p>
                <p className="text-sm text-muted-foreground">{doctorName(doctor.fullName)}</p>
              </div>
              {mayRead && (
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/staff/record/${id}`}>{t('file.record')}</Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
      {file.merges.map((merge) => (
        <Notice
          key={merge.id}
          title={t('file.merged', { code: merge.goneCode })}
          action={
            mayMerge && (
              <Button size="sm" variant="secondary" onClick={() => onUndo(merge)}>
                {t('file.undo')}
              </Button>
            )
          }
        >
          {t('file.mergedDetail', {
            by: merge.by ?? '',
            date: format.date(merge.createdAt),
            reason: merge.reason,
          })}
        </Notice>
      ))}
    </div>
  );
}

export default askedPage('id', PatientsDeskPage);
