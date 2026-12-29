'use client';

import { useTranslations } from 'next-intl';
import { BarChart, Bar, XAxis, YAxis, Cell } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { usePatientTopDiseases } from '@/features/analytics/hooks/usePatientAnalytics';

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

export function PatientTopDiseasesChart() {
  const t = useTranslations('patientOverview');
  const { data, isLoading } = usePatientTopDiseases();

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  return (
    <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
      <div className="mb-4">
        <p className="text-sm font-bold text-foreground">{t('topDiseases')}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{t('topDiseasesDesc')}</p>
      </div>
      {data.length === 0 ? (
        <div className="h-40 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">{t('noData')}</p>
        </div>
      ) : (
        <ChartContainer 
          config={{
            occurrences: {
              label: t('occurrences'),
            }
          }} 
          className="w-full"
          style={{ height: Math.max(data.length * 40, 120) + 'px' }}
        >
          <BarChart
            layout="vertical"
            data={data}
            barSize={14}
            margin={{ top: 0, right: 36, bottom: 0, left: 0 }}
          >
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              axisLine={false}
              tickLine={false}
              width={130}
            />
            <ChartTooltip
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} label={{ position: 'right', fontSize: 11, fill: 'var(--muted-foreground)' }} name={t('occurrences')}>
              {data.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      )}
    </div>
  );
}
