'use client';

import * as React from 'react';
import { PieChart, Pie, Cell, Legend } from 'recharts';
import { useTranslations } from 'next-intl';
import { TopServiceItem } from '@/features/analytics/api/dashboard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useFormat } from '@/hooks/useFormat';
import { ChartDonutIcon } from '@phosphor-icons/react';

interface AdminServiceDistributionChartProps {
  services: TopServiceItem[];
  loading?: boolean;
}

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

export function AdminServiceDistributionChart({ services, loading }: AdminServiceDistributionChartProps) {
  const formats = useFormat();
  const t = useTranslations('adminAnalytics');

  const data = services.map(s => ({
    name: s.name,
    value: s.estimatedRevenue,
    count: s.bookingsCount
  }));

  if (loading) {
    return (
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">{t('charts.serviceDistribution')}</CardTitle>
          <CardDescription className="text-xs font-medium text-muted-foreground">{t('charts.serviceDistributionDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="size-32 rounded-full border-4 border-border border-t-primary animate-spin" />
            <div className="h-4 w-32 bg-muted rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (services.length === 0) {
    return (
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">{t('charts.serviceDistribution')}</CardTitle>
          <CardDescription className="text-xs font-medium text-muted-foreground">
            {t('charts.serviceDistributionDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[350px] pb-10">
          <div className="flex flex-col items-center gap-4">
            {/* Chart Empty Illustration */}
            <ChartDonutIcon size={48} aria-hidden className="text-muted-foreground" />
            <div className="text-center px-6">
              <h3 className="text-sm font-bold text-muted-ink mb-1">
                {t('charts.emptyTitle')}
              </h3>
              <p className="text-xs text-muted-foreground max-w-[200px] leading-relaxed">
                {t('charts.emptySubtitle')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-foreground">{t('charts.serviceDistribution')}</CardTitle>
        <CardDescription className="text-xs font-medium text-muted-foreground">
          {t('charts.serviceDistributionDesc')}
        </CardDescription>
      </CardHeader>
      <CardContent className="min-w-0">
        <div className="h-[280px] w-full mt-2 min-w-0">
          <ChartContainer
            config={data.reduce((acc, d, idx) => {
              acc[`svc_${idx}`] = { label: d.name, color: COLORS[idx % COLORS.length] };
              return acc;
            }, {} as ChartConfig)}
            className="w-full h-[280px]"
          >
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                nameKey="name"
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => formats.money(Number(value))}
                    hideLabel
                  />
                }
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingTop: '20px' }}
              />
            </PieChart>
          </ChartContainer>
        </div>
        
        <div className="mt-4 space-y-2">
          {services.slice(0, 3).map((s, i) => (
            <div key={s.id} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <div className="size-1.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-muted-ink truncate max-w-[120px] font-medium">{s.name}</span>
              </div>
              <span className="text-muted-foreground font-mono">{s.bookingsCount} {t('charts.bookings')}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
