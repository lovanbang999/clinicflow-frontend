'use client';

import { useState } from 'react';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { Period } from './doctor/constants';
import { SummaryCards } from './doctor/SummaryCards';
import { WeeklyBarChart } from './doctor/WeeklyBarChart';
import { BookingStatusDonut } from './doctor/BookingStatusDonut';
import { SourceBreakdown } from './doctor/SourceBreakdown';
import { TopDiagnoses } from './doctor/TopDiagnoses';
import { TopServicesCard } from './doctor/TopServicesCard';
import { HeatmapCard } from './doctor/HeatmapCard';
import { ClinicalKPIs } from './doctor/ClinicalKPIs';
import { RecentPatientsList } from './doctor/RecentPatientsList';
import { TodayTimeline } from './doctor/TodayTimeline';
import { analyticsApi } from '@/features/analytics/api/analytics';
import { useTranslations } from 'next-intl';
import { downloadCsv, getExportDateStamp } from '@/lib/utils/download';
import { useFormat } from '@/hooks/useFormat';

// Main Component
export function DoctorAnalyticsPanel() {
  const formats = useFormat();
  const [period, setPeriod] = useState<Period>('month');
  const [isExporting, setIsExporting] = useState(false);
  const t = useTranslations('doctorWorkspace');

  const periods = [
    { label: t('analytics.periods.7d'), value: '7d' as Period },
    { label: t('analytics.periods.month'), value: 'month' as Period },
    { label: t('analytics.periods.6m'), value: '6m' as Period },
    { label: t('analytics.periods.year'), value: 'year' as Period },
  ];

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      // Fetch fresh data for the export
      const [summary, kpis, diagnoses, services] = await Promise.all([
        analyticsApi.getDoctorSummary(period),
        analyticsApi.getDoctorClinicalKPIs(),
        analyticsApi.getDoctorTopDiagnoses(),
        analyticsApi.getDoctorTopServices(),
      ]);

      const periodLabel = t(`analytics.periods.${period}`);
      const dateStr = formats.dateTime(new Date());

      // Construct beautifully formatted CSV content (with UTF-8 support)
      let csv = "\uFEFF"; // UTF-8 BOM to display accented characters correctly in Excel
      csv += `${t('analytics.csv.title')}\n`;
      csv += `${t('analytics.csv.period', { period: periodLabel })}\n`;
      csv += `${t('analytics.csv.date', { date: dateStr })}\n\n`;

      // 1. Summary section
      csv += `${t('analytics.csv.secSummary')}\n`;
      csv += `${t('analytics.csv.summaryHeaders')}\n`;
      csv += `"${t('analytics.summary.total')}",${summary.total},${summary.deltaTotal > 0 ? '+' : ''}${summary.deltaTotal}%\n`;
      csv += `"${t('analytics.summary.completed')}",${summary.completed},${summary.deltaCompleted > 0 ? '+' : ''}${summary.deltaCompleted}%\n`;
      csv += `"${t('analytics.summary.absentCancel')}",${summary.absentCancel},${summary.deltaAbsentCancel > 0 ? '+' : ''}${summary.deltaAbsentCancel}%\n`;

      const formattedRevenue = formats.money(summary.revenue);

      csv += `"${t('analytics.summary.revenue')}","${formattedRevenue}",${summary.deltaRevenue > 0 ? '+' : ''}${summary.deltaRevenue}%\n`;
      csv += `"${t('analytics.summary.avgMinutes')}",${t('analytics.minutes', { count: summary.avgMinutes })},-\n`;
      csv += `"${t('analytics.summary.rating')}",${summary.rating}/5.0,-\n\n`;

      // 2. Clinical KPIs
      csv += `${t('analytics.csv.secKPIs')}\n`;
      csv += `${t('analytics.csv.kpiHeaders')}\n`;
      csv += `"${t('analytics.clinicalKPIs.avgWaitTime')}",${t('analytics.minutes', { count: kpis.avgWaitMinutes })}\n`;
      csv += `"${t('analytics.clinicalKPIs.returnRate')}",${kpis.returnRate}%\n`;
      csv += `"${t('analytics.clinicalKPIs.labOrderRate')}",${kpis.labOrderRate}%\n`;
      csv += `"${t('analytics.clinicalKPIs.icdUsageRate')}",${kpis.icdUsageRate}%\n`;
      csv += `"${t('analytics.clinicalKPIs.newPatientRate')}",${kpis.newPatientRate}%\n`;
      csv += `"${t('analytics.clinicalKPIs.followUpRate')}",${kpis.followUpRate}%\n\n`;

      // 3. Top Diagnoses
      csv += `${t('analytics.csv.secDiagnoses')}\n`;
      csv += `${t('analytics.csv.diagnosesHeaders')}\n`;
      diagnoses.forEach((d, i) => {
        csv += `${i + 1},"${d.name}",${d.code ?? '-'},${d.count}\n`;
      });
      csv += `\n`;

      // 4. Top Services
      csv += `${t('analytics.csv.secServices')}\n`;
      csv += `${t('analytics.csv.serviceHeaders')}\n`;
      services.forEach((s, i) => {
        csv += `${i + 1},"${s.name}",${s.count}\n`;
      });

      const filePrefix = t('analytics.csv.fileName');
      downloadCsv(csv, `${filePrefix}_${period}_${getExportDateStamp()}.csv`);
    } catch (err) {
      console.error("Failed to export CSV report", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Action bar for CSV export and Period selector */}
      <div className="flex justify-end items-center gap-2 border-b border-border pb-4 flex-wrap">
        {/* CSV Export Button */}
        <button
          onClick={handleExportCSV}
          disabled={isExporting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border hover:border-primary/25 rounded-xl bg-card hover:bg-surface text-xs font-medium text-primary transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DownloadSimpleIcon size={14} className={isExporting ? 'animate-bounce' : ''} />
          <span>{isExporting ? t('analytics.exporting') : t('analytics.exportCsv')}</span>
        </button>

        <div className="inline-flex gap-1 bg-surface border border-border rounded-xl p-1">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                period === p.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-fill-strong'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards period={period} />

      {/* Charts Row: Bar + Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <WeeklyBarChart />
        </div>
        <BookingStatusDonut />
      </div>

      {/* Services & Source Row: Top Services + Source Breakdown + Clinical KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TopServicesCard />
        <SourceBreakdown period={period} />
        <ClinicalKPIs />
      </div>

      {/* Analysis Row: Diagnoses + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TopDiagnoses />
        <div className="lg:col-span-2">
          <HeatmapCard />
        </div>
      </div>

      {/* Bottom Row: Recent patients + Today timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentPatientsList />
        <TodayTimeline />
      </div>
    </div>
  );
}
