import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { downloadCsv, getExportDateStamp, toCsvRow } from '@/lib/utils/download';
import { analyticsApi } from '../api/analytics';
import { figureRows, signed, type Period } from '../utils/doctor-report';

/** The figures on the screen as a file for Excel. */
export function useDoctorCsv() {
  const t = useTranslations('doctorWorkspace.analytics');
  const format = useFormat();
  const minutes = (count: number | null) => (count === null ? '-' : t('minutes', { count }));

  return async (period: Period) => {
    const [summary, figures, diagnoses, services] = await Promise.all([
      analyticsApi.getDoctorSummary(period),
      analyticsApi.getDoctorClinicalFigures(),
      analyticsApi.getDoctorTopDiagnoses(),
      analyticsApi.getDoctorTopServices(),
    ]);
    const lines: unknown[][] = [
      [t('csv.title')],
      [t('csv.period', { period: t(`periods.${period}`) })],
      [t('csv.date', { date: format.dateTime(new Date()) })],
      [],
      [t('csv.secSummary')],
      [t('csv.figure'), t('csv.value'), t('csv.change')],
      [t('summary.total'), summary.total, signed(summary.deltaTotal, summary.prevTotal) ?? '-'],
      [t('summary.completed'), summary.completed, signed(summary.deltaCompleted, summary.prevCompleted) ?? '-'],
      [t('summary.absentCancel'), summary.absentCancel, signed(summary.deltaAbsentCancel, summary.prevAbsentCancel) ?? '-'],
      [t('summary.revenue'), format.money(summary.revenue), signed(summary.deltaRevenue, summary.prevRevenue) ?? '-'],
      [t('summary.avgMinutes'), minutes(summary.avgMinutes), '-'],
      [],
      [t('csv.secFigures')],
      [t('csv.figure'), t('csv.value')],
      [t('figures.avgWaitMinutes'), minutes(figures.avgWaitMinutes)],
      ...figureRows(figures).map(({ key, percent }) => [t(`figures.${key}`), `${percent}%`]),
      [],
      [t('csv.secDiagnoses')],
      [t('csv.rank'), t('csv.diagnosis'), t('csv.code'), t('csv.cases')],
      ...diagnoses.map(({ name, code, count }, index) => [index + 1, name, code ?? '-', count]),
      [],
      [t('csv.secServices')],
      [t('csv.rank'), t('csv.service'), t('csv.cases')],
      ...services.map(({ name, count }, index) => [index + 1, name, count]),
    ];
    downloadCsv(lines.map(toCsvRow).join('\n'), `${t('csv.fileName')}_${period}_${getExportDateStamp()}.csv`);
  };
}
