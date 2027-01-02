'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DownloadSimpleIcon, MoneyIcon, PrinterIcon, ReceiptIcon, TagIcon, UsersIcon } from '@phosphor-icons/react';
import { CountTabs } from '@/components/clinic/CountTabs';
import { TextField } from '@/components/clinic/fields';
import { FigureTile } from '@/components/clinic/FigureTile';
import { Panel, StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/ui/button';
import { DataState } from '@/components/ui/data-state';
import { Icon } from '@/components/ui/icon';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { downloadBlob } from '@/lib/utils/download';
import { managementApi, type Period, type Report } from '../api/management';
import { ReportTable, type ReportView } from '../components/ReportTable';
import { RevenueChart } from '../components/RevenueChart';
import { changeOf, periodOf, PERIODS, shareOf, type PeriodName } from '../utils';

const VIEWS: ReportView[] = ['days', 'months', 'doctors', 'services', 'methods'];

function Figures({ total, before }: Pick<Report, 'total' | 'before'>) {
  const t = useTranslations('reports');
  const format = useFormat();
  const average = total.visits ? total.net / total.visits : 0;
  const discounted = shareOf(total.discount, total.net + total.discount);

  const change = (now: number, then: number | undefined) => {
    const percent = changeOf(now, then);
    if (percent === null) return null;
    if (percent === 0) return t('delta.same');
    return t(percent > 0 ? 'delta.up' : 'delta.down', { percent: format.number(Math.abs(percent)) });
  };

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 print:grid-cols-4">
      <FigureTile
        label={t('figures.net')}
        value={format.money(total.net)}
        icon={MoneyIcon}
        colour="green"
        hint={change(total.net, before?.net)}
      />
      <FigureTile
        label={t('figures.visits')}
        value={format.number(total.visits)}
        icon={UsersIcon}
        colour="blue"
        hint={change(total.visits, before?.visits)}
      />
      <FigureTile
        label={t('figures.average')}
        value={format.money(Math.round(average / 1000) * 1000)}
        icon={ReceiptIcon}
        colour="violet"
        hint={change(average, before?.visits ? before.net / before.visits : undefined)}
      />
      <FigureTile
        label={t('figures.discount')}
        value={format.money(total.discount)}
        icon={TagIcon}
        colour="orange"
        hint={!!discounted && t('delta.ofPrice', { percent: format.number(discounted) })}
      />
    </div>
  );
}

/** What the clinic earned: receipts minus refunds, broken down five ways. */
export default function ReportsPage() {
  const t = useTranslations('reports');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const today = getClinicDateString();
  const [name, setName] = useState<PeriodName>('MONTH');
  const [period, setPeriod] = useState<Period>(() => periodOf('MONTH', today));
  const [view, setView] = useState<ReportView>('days');
  const isBackwards = !period.from || !period.to || period.from > period.to;
  const { data, isLoading, error, refetch } = useApiData<Report | null>(
    () => (isBackwards ? Promise.resolve(null) : managementApi.report(period)),
    null,
    [period.from, period.to],
  );

  const span = ({ from, to }: Period) =>
    from === to ? format.date(from) : t('span', { from: format.date(from), to: format.date(to) });
  const subtitle = isBackwards
    ? undefined
    : [span(period), period.to === today && t('untilNow', { time: format.time(new Date()) })].filter(Boolean).join(', ');

  return (
    <StaffPage
      title={t('title')}
      subtitle={subtitle}
      className="print:p-0"
      actions={
        <div className="contents print:hidden">
          <Select
            value={name}
            onValueChange={(next: PeriodName) => {
              setName(next);
              if (next !== 'CUSTOM') setPeriod(periodOf(next, today));
            }}
          >
            <SelectTrigger aria-label={t('period')} className="min-w-40 max-sm:basis-full print:hidden">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(`periods.${option}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="secondary" className="print:hidden" disabled={!data} onClick={() => window.print()}>
            <Icon icon={PrinterIcon} size={18} />
            {t('print')}
          </Button>
          <Button
            variant="secondary"
            className="print:hidden"
            disabled={!data || isBusy}
            onClick={() =>
              run(() => managementApi.reportFile(period), {
                done: t('exported'),
                then: (file) => downloadBlob(file, `seedwell-${period.from}-${period.to}.xlsx`),
              })
            }
          >
            <Icon icon={DownloadSimpleIcon} size={18} />
            {t('file')}
          </Button>
        </div>
      }
    >
      {name === 'CUSTOM' && (
        <div className="grid max-w-md grid-cols-2 gap-4 [--field:var(--card)] print:hidden">
          <TextField
            label={t('from')}
            type="date"
            max={today}
            value={period.from}
            onValueChange={(from) => setPeriod({ ...period, from })}
            error={isBackwards && t('order')}
          />
          <TextField
            label={t('to')}
            type="date"
            max={today}
            value={period.to}
            onValueChange={(to) => setPeriod({ ...period, to })}
          />
        </div>
      )}
      {!isBackwards && (
        <DataState data={data} isLoading={isLoading} error={error} onRetry={refetch}>
          {(report) => (
            <>
              <Figures total={report.total} before={report.before} />
              <RevenueChart {...report.chart} />
              <CountTabs
                label={t('views')}
                tabs={VIEWS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
                value={view}
                onValueChange={setView}
              >
                <Panel isFlush className="print:shadow-none">
                  {report.total.lines ? (
                    <ReportTable report={report} view={view} />
                  ) : (
                    <p className="p-5 text-muted-foreground">{t('none')}</p>
                  )}
                </Panel>
              </CountTabs>
              <p className="text-sm text-muted-foreground">
                {report.before &&
                  `${t('before', { from: format.date(report.before.from), to: format.date(report.before.to) })} `}
                {t('note')}
              </p>
            </>
          )}
        </DataState>
      )}
    </StaffPage>
  );
}
