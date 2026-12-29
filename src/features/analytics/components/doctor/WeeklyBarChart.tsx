import { BarChart, Bar, XAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useDoctorPatientsPerMonth, useDoctorWeeklyBookings } from '@/features/analytics/hooks/useDoctorAnalytics';
import { COLORS } from './constants';
import { CardShell, CardTitle } from './SharedComponents';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

/** The API names the days of the week this way, Monday first. */
const WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function WeeklyBarChart() {
  const { data, isLoading } = useDoctorPatientsPerMonth();
  const { data: weeklyData, isLoading: isWeeklyLoading } = useDoctorWeeklyBookings();
  const t = useTranslations('doctorWorkspace');
  const formats = useFormat();

  const formatted = data.map((d) => {
    return {
      month: t('analytics.weeklyChart.monthShort', { month: parseInt(d.month.split('-')[1], 10) }),
      count: d.count,
    };
  });

  const weekDays = WEEK.map((day) => ({ day, count: weeklyData.find((d) => d.day === day)?.count ?? 0 }));
  const maxVal = Math.max(...weekDays.map((d) => d.count), 1);
  const isOverallLoading = isLoading || isWeeklyLoading;

  return (
    <CardShell>
      <CardTitle title={t('analytics.weeklyChart.title')} sub={t('analytics.weeklyChart.sub')} />
      {isOverallLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : (
        <>
          <div className="flex items-end gap-2 h-28">
            {weekDays.map((d, i) => {
              const heightPct = (d.count / maxVal) * 100;
              const isMax = d.count === maxVal;
              return (
                <div key={i} className="flex flex-col items-center flex-1 h-full">
                  <div className="text-xs font-semibold text-foreground mb-1">{d.count || ''}</div>
                  <div className="flex-1 w-full relative flex items-end">
                    <div
                      className="w-full rounded-t-[4px] transition-all"
                      style={{ height: `${Math.max(heightPct, 4)}%`, background: isMax ? COLORS.BLUE : 'color-mix(in srgb, var(--primary) 50%, var(--card))' }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{formats.weekday(new Date(Date.UTC(2023, 0, 2 + i, 5)))}</div>
                </div>
              );
            })}
          </div>
          {formatted.length > 0 && (
            <div className="mt-4 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">{t('analytics.weeklyChart.trend')}</p>
              <ChartContainer config={{ count: { label: t('analytics.weeklyChart.visits'), color: COLORS.BLUE } }} className="h-14 w-full">
                <BarChart data={formatted} barSize={12} margin={{ top: 2, right: 0, bottom: 0, left: -36 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: 'var(--bar)' }} axisLine={false} tickLine={false} />
                  <ChartTooltip cursor={{ fill: 'var(--surface)' }} content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill={COLORS.BLUE} radius={[4,4,0,0]} />
                </BarChart>
              </ChartContainer>
            </div>
          )}
        </>
      )}
    </CardShell>
  );
}
