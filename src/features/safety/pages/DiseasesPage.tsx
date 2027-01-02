'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DotsThreeIcon } from '@phosphor-icons/react';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Person } from '@/components/clinic/Person';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useNow } from '@/hooks/useNow';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { safetyApi, type DiseaseReport } from '../api/safety';
import { CaseTextDialog, SeeCaseDialog, type CaseStep } from '../components/CaseDialogs';
import { DiseaseList } from '../components/DiseaseList';
import { ReportDiseaseDialog } from '../components/ReportDiseaseDialog';
import { timeLeft } from '../utils';

type Tab = 'open' | 'done' | 'list';
type Dialog = { kind: 'report' | 'see' | CaseStep; report: DiseaseReport };

const isOpen = ({ step }: DiseaseReport) => step === 'REPORT' || step === 'CASE_CODE';

/** Every case the law wants to hear about, from the diagnosis to the code in the national system. */
function DiseasesPage({ asked }: { asked: string | null }) {
  const t = useTranslations('diseases');
  const format = useFormat();
  const doctorName = useDoctorName();
  const now = useNow();
  const user = useAuthStore((state) => state.user);
  const board = useBoard(() => safetyApi.diseases());
  const [tab, setTab] = useState<Tab>('open');
  const [chosen, setChosen] = useState<Dialog | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  const reports = board.data?.reports ?? [];
  const open = reports.filter(isOpen).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const done = reports.filter((report) => !isOpen(report));
  const list = board.data?.list;

  // The address may ask for one case, by its number or the number of the visit
  const askedReport = reports.find(
    ({ id, visit, step }) => step === 'REPORT' && (id === asked || visit.id === asked),
  );
  const dialog: Dialog | null =
    chosen ?? (askedReport && !isDismissed ? { kind: 'report', report: askedReport } : null);

  const close = () => {
    setChosen(null);
    setIsDismissed(true);
  };
  const finish = () => {
    close();
    void board.reload();
  };

  const progress = (report: DiseaseReport) => {
    if (report.step === 'REPORT') {
      const { isOver, hours, minutes } = timeLeft(report.dueAt, now);
      return (
        <>
          <p
            className={
              report.isUrgent || isOver ? 'font-semibold text-destructive' : 'font-semibold'
            }
          >
            {t(isOver ? 'over' : 'left', { hours, minutes })}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('due', { time: format.dateTime(report.dueAt) })}
          </p>
        </>
      );
    }
    const at = report.withdrawnAt ?? report.correctedAt ?? report.reportedAt;
    return (
      <>
        <p>
          {t(`step.${report.correctedAt && report.step === 'DONE' ? 'CORRECTED' : report.step}`)}
        </p>
        {at && <p className="text-sm text-muted-foreground">{format.dateTime(at)}</p>}
        {report.isLate && (
          <Badge variant="warn" className="mt-1">
            {t('late')}
          </Badge>
        )}
      </>
    );
  };

  const actions = (report: DiseaseReport) => {
    const ask = (kind: Dialog['kind']) => () => setChosen({ kind, report });
    const extra: ('withdraw' | 'correct')[] = [];
    if (report.step === 'REPORT') extra.push('withdraw');
    if (report.reportedAt && !report.correctedAt) extra.push('correct');
    return (
      <div className="inline-flex items-center gap-2">
        {report.step === 'REPORT' && (
          <Button size="sm" onClick={ask('report')}>
            {t('report.action')}
          </Button>
        )}
        {report.step === 'CASE_CODE' && (
          <Button size="sm" onClick={ask('caseCode')}>
            {t('caseCode.action')}
          </Button>
        )}
        {report.step !== 'REPORT' && (
          <Button size="sm" variant="secondary" onClick={ask('see')}>
            {t('see')}
          </Button>
        )}
        {extra.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t('more', { name: report.visit.patientProfile.fullName })}
              >
                <Icon icon={DotsThreeIcon} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {extra.map((kind) => (
                <DropdownMenuItem key={kind} onSelect={ask(kind)}>
                  {t(`${kind}.action`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    );
  };

  const columns: Column<DiseaseReport>[] = [
    {
      key: 'patient',
      header: t('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: ({ visit }) => (
        <Person patient={visit.patientProfile} code={visit.code} withBirth={false} />
      ),
    },
    {
      key: 'disease',
      header: t('columns.disease'),
      cell: ({ name, code, visit }) => (
        <>
          <p className="font-medium">{name}</p>
          <p className="text-sm text-muted-foreground">
            {[code, doctorName(visit.doctor.fullName)].join(', ')}
          </p>
        </>
      ),
    },
    { key: 'progress', header: t('columns.progress'), cell: progress },
    { key: 'actions', header: t('report.action'), align: 'right', isAction: true, cell: actions },
  ];

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <CountTabs
        label={t('views')}
        tabs={[
          { value: 'open', label: t('tabs.open'), count: board.data ? open.length : undefined },
          { value: 'done', label: t('tabs.done'), count: board.data ? done.length : undefined },
          { value: 'list', label: t(list && !list.signedAt ? 'tabs.listWaiting' : 'tabs.list') },
        ]}
        value={tab}
        onValueChange={setTab}
      >
        {tab === 'list' && list ? (
          <DiseaseList
            list={list}
            maySign={can(user, 'emergency.review')}
            onDone={() => void board.reload()}
          />
        ) : (
          <Panel isFlush>
            <DataState
              {...board}
              data={board.data && (tab === 'open' ? open : done)}
              onRetry={board.reload}
              empty={<EmptyState title={t(tab === 'open' ? 'noneOpen' : 'noneDone')} />}
            >
              {(rows) => (
                <ListTable
                  label={t(tab === 'open' ? 'tabs.open' : 'tabs.done')}
                  columns={columns}
                  rows={rows}
                />
              )}
            </DataState>
          </Panel>
        )}
      </CountTabs>

      {dialog?.kind === 'report' && (
        <ReportDiseaseDialog
          report={dialog.report}
          station={board.data?.station}
          onClose={close}
          onDone={finish}
        />
      )}
      {dialog?.kind === 'see' && <SeeCaseDialog report={dialog.report} onClose={close} />}
      {dialog && dialog.kind !== 'report' && dialog.kind !== 'see' && (
        <CaseTextDialog step={dialog.kind} report={dialog.report} onClose={close} onDone={finish} />
      )}
    </StaffPage>
  );
}

export default askedPage('case', DiseasesPage);
