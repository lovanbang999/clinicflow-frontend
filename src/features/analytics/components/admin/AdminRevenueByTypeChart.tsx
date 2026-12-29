'use client';

import * as React from 'react';
import { PieChart, Pie, Cell, Legend } from 'recharts';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useFormat } from '@/hooks/useFormat';
import { ChartDonutIcon } from '@phosphor-icons/react';

interface AdminRevenueByTypeChartProps {
  revenueByType?: {
    CONSULTATION: number;
    SERVICE: number;
    PHARMACY: number;
  };
  loading?: boolean;
}

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']; // Cấm màu tím, dùng màu blue, light-blue, emerald

export function AdminRevenueByTypeChart({ revenueByType, loading }: AdminRevenueByTypeChartProps) {
  const formats = useFormat();
  const t = useTranslations('adminAnalytics');

  const rawData = React.useMemo(() => {
    if (!revenueByType) return [];
    return [
      { key: 'CONSULTATION', labelKey: 'typeConsultation', value: revenueByType.CONSULTATION },
      { key: 'SERVICE', labelKey: 'typeService', value: revenueByType.SERVICE },
      { key: 'PHARMACY', labelKey: 'typePharmacy', value: revenueByType.PHARMACY },
    ].filter(item => item.value > 0);
  }, [revenueByType]);

  const data = rawData.map(item => ({
    name: t(`charts.${item.labelKey}` as Parameters<typeof t>[0]),
    value: item.value,
  }));

  if (loading) {
    return (
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">{t('charts.revenueByType')}</CardTitle>
          <CardDescription className="text-xs font-medium text-muted-foreground">
            {t('charts.revenueByTypeDesc')}
          </CardDescription>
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

  if (data.length === 0) {
    return (
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">{t('charts.revenueByType')}</CardTitle>
          <CardDescription className="text-xs font-medium text-muted-foreground">
            {t('charts.revenueByTypeDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[350px] pb-10">
          <div className="flex flex-col items-center gap-4">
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

  const chartConfig = data.reduce((acc, d, idx) => {
    acc[`type_${idx}`] = { label: d.name, color: COLORS[idx % COLORS.length] };
    return acc;
  }, {} as ChartConfig);

  return (
    <Card className="rounded-2xl border-border shadow-sm overflow-hidden h-full min-w-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-foreground">{t('charts.revenueByType')}</CardTitle>
        <CardDescription className="text-xs font-medium text-muted-foreground">
          {t('charts.revenueByTypeDesc')}
        </CardDescription>
      </CardHeader>
      <CardContent className="min-w-0">
        <div className="h-[280px] w-full mt-2 min-w-0">
          <ChartContainer config={chartConfig} className="w-full h-[280px]">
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
      </CardContent>
    </Card>
  );
}
