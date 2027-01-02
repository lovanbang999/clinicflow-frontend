'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CheckCircleIcon,
  ClockIcon,
  DownloadSimpleIcon,
  StethoscopeIcon,
  UserMinusIcon,
  WalletIcon,
} from '@phosphor-icons/react';
import { FigureTile } from '@/components/core/FigureTile';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { DataState, SkeletonRows } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { analyticsApi, type DoctorSummary } from '../api/analytics';
import { ArrivalsCard } from '../components/doctor/ArrivalsCard';
import { Columns, ShareBars } from '../components/doctor/Bars';
import { AnswerCard, ReportCard } from '../components/doctor/ReportCard';
import { RecentVisitsCard, TodayCard } from '../components/doctor/VisitLists';
import { useDoctorCsv } from '../hooks/useDoctorCsv';
import { partOf, PERIODS, signed, type Period, figureRows } from '../utils/doctor-report';
import { weekdayDate } from '../utils/weekday';

const SOURCES = ['online', 'walkIn', 'phone'] as const;

/** What a doctor did, for the doctor alone. Counted from visits. */
export default function DoctorAnalyticsPage() {
  const tPage = useTranslations('doctorWorkspace');
  const t = useTranslations('doctorWorkspace.analytics');
  const format = useFormat();
  const [period, setPeriod] = useState<Period>('month');
  const summary = useApiData<DoctorSummary | null>(
    () => analyticsApi.getDoctorSummary(period),
    null,
    [period],
  );
  const exportCsv = useDoctorCsv();
  const { run, isBusy } = useAction();

  return (
    <StaffPage
      title={tPage('analyticsTitle')}
      subtitle={tPage('analyticsDesc')}
      actions={
        <Button variant="secondary" disabled={isBusy} onClick={() => run(() => exportCsv(period))}>
          <Icon icon={DownloadSimpleIcon} size={18} />
          {t(isBusy ? 'exporting' : 'exportCsv')}
        </Button>
      }
    >
      <SegmentedControl
        label={t('period')}
        value={period}
        onValueChange={setPeriod}
        options={PERIODS.map((value) => ({ value, label: t(`periods.${value}`) }))}
      />
      <DataState
        {...summary}
        onRetry={summary.refetch}
        loading={
          <Panel>
            <SkeletonRows rows={2} />
          </Panel>
        }
      >
        {(data) => data && <Tiles summary={data} />}
      </DataState>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ReportCard title={t('week.title')} load={analyticsApi.getDoctorWeek}>
          {(week) => (
            <Columns
              items={week.map(({ day, count }, index) => ({
                key: day,
                // The API starts on Monday
                label: format.weekday(weekdayDate(index + 1)),
                count,
              }))}
            />
          )}
        </ReportCard>
        <ReportCard title={t('months.title')} load={analyticsApi.getDoctorPatientsPerMonth}>
          {(months) => (
            <Columns
              items={months.map(({ month, count }) => ({
                key: month,
                label: t('months.short', { month: Number(month.slice(5)) }),
                count,
              }))}
            />
          )}
        </ReportCard>
        <TodayCard />
        <RecentVisitsCard />
        <ReportCard
          title={t('endings.title')}
          hint={t('endings.sub')}
          load={analyticsApi.getDoctorEndings}
          isEmpty={(endings) => endings.every(({ count }) => count === 0)}
        >
          {(endings) => {
            const all = endings.reduce((sum, { count }) => sum + count, 0);
            return (
              <ShareBars
                rows={endings.map(({ status, count }) => ({
                  key: status,
                  label: t(`endings.${status}`),
                  value: count,
                  part: partOf(count, all),
                }))}
              />
            );
          }}
        </ReportCard>
        <AnswerCard
          title={t('sources.title')}
          hint={t(`periods.${period}`)}
          answer={summary}
          isEmpty={({ total }) => total === 0}
        >
          {({ sourceBreakdown, total }) => (
            <ShareBars
              rows={SOURCES.map((source) => ({
                key: source,
                label: t(`sources.${source}`),
                value: sourceBreakdown[source],
                part: partOf(sourceBreakdown[source], total),
              }))}
            />
          )}
        </AnswerCard>
        <ReportCard
          title={tPage('topDiagnoses')}
          hint={tPage('topDiagnosesDesc')}
          load={analyticsApi.getDoctorTopDiagnoses}
        >
          {(diagnoses) => (
            <ShareBars
              rows={diagnoses.map(({ code, name, count }) => ({
                key: code ?? name,
                label: name,
                detail: code,
                value: count,
                part: partOf(count, diagnoses[0].count),
              }))}
            />
          )}
        </ReportCard>
        <ReportCard
          title={t('topServices.title')}
          hint={t('topServices.sub')}
          load={analyticsApi.getDoctorTopServices}
        >
          {(services) => (
            <ShareBars
              rows={services.map(({ name, count }) => ({
                key: name,
                label: name,
                value: count,
                part: partOf(count, services[0].count),
              }))}
            />
          )}
        </ReportCard>
        <ReportCard
          title={t('figures.title')}
          hint={({ meta }) =>
            t('figures.sub', { visits: meta.totalVisits, records: meta.totalRecords })
          }
          load={analyticsApi.getDoctorClinicalFigures}
          isEmpty={({ meta }) => meta.totalVisits === 0}
        >
          {(figures) => (
            <ShareBars
              rows={[
                {
                  key: 'avgWaitMinutes',
                  label: t('figures.avgWaitMinutes'),
                  value:
                    figures.avgWaitMinutes === null
                      ? '-'
                      : t('minutes', { count: figures.avgWaitMinutes }),
                },
                ...figureRows(figures).map(({ key, percent }) => ({
                  key,
                  label: t(`figures.${key}`),
                  value: `${percent}%`,
                  part: percent / 100,
                })),
              ]}
            />
          )}
        </ReportCard>
        <ArrivalsCard />
      </div>
    </StaffPage>
  );
}

function Tiles({ summary }: { summary: DoctorSummary }) {
  const t = useTranslations('doctorWorkspace.analytics');
  const format = useFormat();
  const versus = (delta: number, before: number) => {
    const change = signed(delta, before);
    return change && t('versus', { delta: change });
  };

  return (
    // The last one is money and needs the room on a phone
    <div className="grid grid-cols-2 gap-3 max-md:*:last:col-span-2 md:grid-cols-3 xl:grid-cols-5">
      <FigureTile
        label={t('summary.total')}
        value={summary.total}
        icon={StethoscopeIcon}
        colour="blue"
        hint={versus(summary.deltaTotal, summary.prevTotal)}
      />
      <FigureTile
        label={t('summary.completed')}
        value={summary.completed}
        icon={CheckCircleIcon}
        colour="green"
        hint={versus(summary.deltaCompleted, summary.prevCompleted)}
      />
      <FigureTile
        label={t('summary.absentCancel')}
        value={summary.absentCancel}
        icon={UserMinusIcon}
        colour="orange"
        hint={versus(summary.deltaAbsentCancel, summary.prevAbsentCancel)}
      />
      <FigureTile
        label={t('summary.avgMinutes')}
        value={summary.avgMinutes === null ? '-' : t('minutes', { count: summary.avgMinutes })}
        icon={ClockIcon}
        colour="violet"
      />
      <FigureTile
        label={t('summary.revenue')}
        value={format.money(summary.revenue)}
        icon={WalletIcon}
        colour="green"
        hint={versus(summary.deltaRevenue, summary.prevRevenue)}
      />
    </div>
  );
}
