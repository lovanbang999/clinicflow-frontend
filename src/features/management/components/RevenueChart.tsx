'use client';

import { useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Panel } from '@/components/core/Panel';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { useFormat } from '@/hooks/useFormat';
import type { Report } from '../api/management';

type Point = Report['chart']['points'][number];

/** One bar for every day or month. The table below has the same numbers. */
export function RevenueChart({ by, points }: Report['chart']) {
  const t = useTranslations('reports.chart');
  const format = useFormat();
  if (points.length < 2) return null;

  const tick = (key: string) =>
    by === 'month' ? `${key.slice(5)}/${key.slice(2, 4)}` : format.dayMonth(key);
  const fullName = (key: string) =>
    by === 'month' ? format.monthYear(`${key}-15`) : format.longDate(key);

  return (
    <Panel title={t(by)} className="break-inside-avoid">
      <div role="img" aria-label={t('label')}>
        <ChartContainer
          config={{ net: { label: t(by), color: 'var(--chart-1)' } }}
          className="aspect-auto h-60 w-full"
        >
          <BarChart data={points} margin={{ top: 8, right: 4, left: 4 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="key"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={16}
              tickFormatter={tick}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={78}
              tickCount={4}
              tickFormatter={format.shortMoney}
            />
            <ChartTooltip
              cursor={{ fill: 'var(--fill)' }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as Point | undefined;
                if (!active || !point) return null;
                return (
                  <div className="rounded-xl bg-popover px-3.5 py-2.5 text-sm shadow-float">
                    <p className="text-muted-foreground">{fullName(point.key)}</p>
                    <p className="text-base font-semibold tabular-nums">
                      {format.money(point.net)}
                    </p>
                    <p className="text-muted-foreground">{t('visits', { count: point.visits })}</p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="net"
              fill="var(--color-net)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </Panel>
  );
}
