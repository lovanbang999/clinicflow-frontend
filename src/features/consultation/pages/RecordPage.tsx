'use client';

import { useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, DownloadSimpleIcon, PrinterIcon } from '@phosphor-icons/react';
import { CountTabs } from '@/components/core/CountTabs';
import { Facts } from '@/components/core/Facts';
import { ListTable } from '@/components/core/ListTable';
import { PaperFrame } from '@/components/clinic/PaperFrame';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { AUDIT_ACTIONS } from '@/features/access/api/access';
import { SignedFilesPanel } from '@/features/connections/components/SignedFilesPanel';
import { missingDetails } from '@/features/patients/utils/missing-details';
import { visitsApi, type AccessLogEntry, type DocumentKind } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link, useRouter } from '@/i18n/navigation';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { downloadBlob } from '@/lib/utils/download';
import { ageOf } from '@/lib/utils/patient.utils';
import { printHtml } from '@/lib/utils/print-html';
import type { VisitDetail, VisitRecord } from '@/types';
import { AddendumDialog, ReplaceDialog } from '../components/desk/RecordDialogs';

const PAPERS = {
  record: 'RECORD',
  prescription: 'PRESCRIPTION',
  summary: 'SUMMARY',
  transfer: 'TRANSFER',
} as const satisfies Record<string, DocumentKind>;
type PaperTab = keyof typeof PAPERS;
type Tab = PaperTab | 'log';

const ADULT_AGE = 18;

export default function RecordPage() {
  const { id } = useParams<{ id: string }>();
  const query = useSearchParams();
  const visit = useApiData<VisitDetail | null>(() => visitsApi.get(id), null, [id]);
  return (
    <DataState {...visit} onRetry={visit.refetch}>
      {() =>
        visit.data?.medicalRecord && (
          <RecordView
            key={visit.data.id}
            visit={visit.data}
            record={visit.data.medicalRecord}
            firstTab={query.get('tab') === 'transfer' ? 'transfer' : 'record'}
            isReplacing={query.get('replace') === '1'}
            onChanged={() => void visit.refetch()}
          />
        )
      }
    </DataState>
  );
}

interface RecordViewProps {
  visit: VisitDetail;
  record: VisitRecord;
  firstTab: Tab;
  isReplacing: boolean;
  onChanged: () => void;
}

function RecordView({ visit, record, firstTab, isReplacing, onChanged }: RecordViewProps) {
  const t = useTranslations('emrRecord');
  const router = useRouter();
  const format = useFormat();
  const user = useAuthStore((state) => state.user);
  const { run, isBusy } = useAction();
  const isMine = visit.doctorId === user?.id && !!record.signedAt;
  const { prescription } = record;
  const canReplace = isMine && !!prescription?.signedAt;
  const [tab, setTab] = useState<Tab>(
    isReplacing || (firstTab === 'transfer' && !record.transferTo) ? 'prescription' : firstTab,
  );
  const [dialog, setDialog] = useState<'add' | 'replace' | null>(
    isReplacing && canReplace ? 'replace' : null,
  );
  const [versionId, setVersionId] = useState<string>();
  const paper = tab === 'log' || (tab === 'prescription' && !prescription) ? null : tab;

  const options = { prescriptionId: tab === 'prescription' ? versionId : undefined };
  const html = useApiData<string | null>(
    async () =>
      paper ? visitsApi.document(visit.id, PAPERS[paper], { ...options, purpose: 'VIEW' }) : null,
    null,
    // `visit` too: an addition or a new prescription changes the paper
    [visit, paper, versionId],
  );
  const log = useApiData<AccessLogEntry[] | null>(
    async () => (tab === 'log' ? visitsApi.accessLog(visit.id) : null),
    null,
    [visit.id, tab],
  );
  const finish = () => {
    setDialog(null);
    setVersionId(undefined);
    onChanged();
  };

  const print = (kind: PaperTab) =>
    run(() => visitsApi.document(visit.id, PAPERS[kind], { ...options, purpose: 'PRINT' }), {
      then: printHtml,
    });
  const save = () =>
    run(() => visitsApi.exportJson(visit.id), {
      done: t('exported'),
      then: (content) =>
        downloadBlob(
          new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }),
          `${visit.code}.json`,
        ),
    });

  const tabs = (
    [
      'record',
      'prescription',
      'summary',
      'log',
      ...(record.transferTo ? ['transfer' as const] : []),
    ] as const
  ).map((value) => ({ value, label: t(`tabs.${value}`), count: undefined }));

  return (
    <StaffPage
      title={visit.patientProfile.fullName}
      subtitle={t('subtitle', { code: visit.code, date: format.date(visit.visitDate) })}
      actions={
        <>
          <Button variant="ghost" onClick={() => router.back()}>
            <Icon icon={ArrowLeftIcon} size={18} />
            {t('back')}
          </Button>
          {paper && (
            <Button variant="secondary" disabled={isBusy} onClick={() => print(paper)}>
              <Icon icon={PrinterIcon} size={18} />
              {t('print')}
            </Button>
          )}
          {record.signedAt && (
            <Button variant="secondary" disabled={isBusy} onClick={save}>
              <Icon icon={DownloadSimpleIcon} size={18} />
              {t('export')}
            </Button>
          )}
          {!record.signedAt && visit.doctorId === user?.id && (
            <Button asChild>
              <Link href={`/staff/consult/${visit.id}`}>{t('open')}</Link>
            </Button>
          )}
          {isMine &&
            (tab === 'prescription' && canReplace ? (
              <Button onClick={() => setDialog('replace')}>{t('replace.button')}</Button>
            ) : (
              <Button onClick={() => setDialog('add')}>{t('addendum.button')}</Button>
            ))}
        </>
      }
    >
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <CountTabs
          label={visit.patientProfile.fullName}
          tabs={tabs}
          value={tab}
          onValueChange={setTab}
        >
          {tab === 'log' && (
            <DataState {...log} onRetry={log.refetch}>
              {(entries) => <LogTable entries={entries ?? []} />}
            </DataState>
          )}
          {tab === 'prescription' && !prescription && (
            <Panel>
              <p className="text-muted-foreground">{t('noPrescription')}</p>
            </Panel>
          )}
          {paper && (
            <DataState {...html} onRetry={html.refetch}>
              {(content) =>
                content && (
                  <PaperFrame html={content} title={t('paper', { name: t(`tabs.${paper}`) })} />
                )
              }
            </DataState>
          )}
        </CountTabs>

        <aside className="grid gap-4">
          <StatusPanel visit={visit} record={record} />
          {record.signedAt && (
            <SignedFilesPanel
              visitId={visit.id}
              visitCode={visit.code}
              prescription={prescription}
              additions={record.addenda}
              maySign={!!user && can(user, 'emr.sign')}
            />
          )}
          {tab === 'prescription' && prescription && (
            <VersionsPanel
              record={record}
              shownId={versionId ?? prescription.id}
              onShow={(id) => setVersionId(id === prescription.id ? undefined : id)}
            />
          )}
          <MissingPanel visit={visit} canFill={!!user && can(user, 'patient.edit')} />
        </aside>
      </div>
      {dialog === 'add' && (
        <AddendumDialog visit={visit} onClose={() => setDialog(null)} onDone={finish} />
      )}
      {dialog === 'replace' && prescription && (
        <ReplaceDialog
          visit={visit}
          prescription={prescription}
          onClose={() => setDialog(null)}
          onDone={finish}
        />
      )}
    </StaffPage>
  );
}

const missingOf = ({ patientProfile }: VisitDetail) => {
  const age = ageOf(patientProfile.dateOfBirth);
  return missingDetails(
    {
      ...patientProfile,
      phone: patientProfile.phone ?? null,
      nationalId: patientProfile.nationalId ?? null,
    },
    !!age && (age.unit !== 'years' || age.count < ADULT_AGE),
  );
};

function StatusPanel({ visit, record }: { visit: VisitDetail; record: VisitRecord }) {
  const t = useTranslations('emrRecord.status');
  const format = useFormat();
  const doctorName = useDoctorName();
  const isComplete = !missingOf(visit).length;
  const { signedAt, snapshot, retainUntil } = record;
  return (
    <Panel title={t('title')}>
      <Badge variant={!signedAt || !isComplete ? 'warn' : 'done'} className="mb-3">
        {t(!signedAt ? 'writing' : isComplete ? 'complete' : 'incomplete')}
      </Badge>
      <Facts
        facts={[
          [t('signer'), signedAt ? doctorName(visit.doctor.fullName) : t('notSigned')],
          [t('signedAt'), signedAt && format.dateTime(signedAt)],
          [t('hash'), snapshot && <span className="text-sm break-all">{snapshot.hash}</span>],
          [t('keep'), retainUntil && format.date(retainUntil)],
        ]}
      />
    </Panel>
  );
}

interface VersionsPanelProps {
  record: VisitRecord;
  shownId: string;
  onShow: (id: string) => void;
}

function VersionsPanel({
  record: { prescription, allPrescriptions },
  shownId,
  onShow,
}: VersionsPanelProps) {
  const t = useTranslations('emrRecord.versions');
  const format = useFormat();
  if (!prescription || !allPrescriptions.length) return null;
  return (
    <Panel title={t('title')}>
      <ul className="divide-y divide-border">
        {[prescription, ...allPrescriptions.toReversed()].map(
          ({ id, code, signedAt, replaceReason }) => (
            <li key={id} className="grid gap-1 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{code}</p>
                <Badge variant={id === prescription.id ? 'done' : 'waiting'}>
                  {t(id === prescription.id ? 'current' : 'replaced')}
                </Badge>
              </div>
              {signedAt && (
                <p className="text-sm text-muted-foreground">{format.dateTime(signedAt)}</p>
              )}
              {replaceReason && <p className="text-sm">{t('why', { reason: replaceReason })}</p>}
              <Button
                size="sm"
                variant="secondary"
                className="justify-self-start"
                disabled={id === shownId}
                aria-label={t('viewLabel', { code: code ?? '' })}
                onClick={() => onShow(id)}
              >
                {t(id === shownId ? 'shown' : 'view')}
              </Button>
            </li>
          ),
        )}
      </ul>
    </Panel>
  );
}

function MissingPanel({ visit, canFill }: { visit: VisitDetail; canFill: boolean }) {
  const t = useTranslations('emrRecord.missing');
  const tField = useTranslations('patientDesk.missingFields');
  const missing = missingOf(visit);
  if (!missing.length) return null;
  return (
    <Panel title={t('title')}>
      <p>{missing.map((field) => tField(field)).join(', ')}</p>
      {canFill ? (
        <Button asChild size="sm" variant="secondary" className="mt-3">
          <Link href={`/staff/patients?id=${visit.patientProfile.id}`}>{t('fill')}</Link>
        </Button>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{t('desk')}</p>
      )}
    </Panel>
  );
}

function LogTable({ entries }: { entries: AccessLogEntry[] }) {
  const t = useTranslations('emrRecord.log');
  const tStaff = useTranslations('staff');
  const format = useFormat();
  return (
    <ListTable
      label={t('what')}
      rows={entries}
      columns={[
        { key: 'time', header: t('time'), cell: ({ createdAt }) => format.dateTime(createdAt) },
        { key: 'who', header: t('who'), cell: ({ actor }) => actor?.fullName ?? '' },
        {
          key: 'what',
          header: t('what'),
          cell: ({ action }) => {
            const known = AUDIT_ACTIONS.find((name) => name === action);
            return known ? tStaff(`accessLog.actions.${known}`) : action;
          },
        },
      ]}
    />
  );
}
