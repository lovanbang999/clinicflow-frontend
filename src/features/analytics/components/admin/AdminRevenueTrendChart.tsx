'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { useTranslations } from 'next-intl';
import { DownloadIcon, UserIcon } from '@phosphor-icons/react';
import { useAdminRevenueChart } from '@/features/analytics/hooks/useAdminDashboard';
import { RevenueChartItem } from '@/features/analytics/api/dashboard';
import { getExportDateStamp } from '@/lib/utils/download';
import { useFormat } from '@/hooks/useFormat';

interface AdminRevenueTrendChartProps {
  data?: RevenueChartItem[];
  loading?: boolean;
  isExternalRange?: boolean;
  chartHeight?: string;
}

const chartConfig = {
  revenue: {
    label: 'Revenue',
    color: 'var(--primary)',
  },
} satisfies ChartConfig;

export function AdminRevenueTrendChart({ 
  data: externalData, 
  loading: externalLoading,
  isExternalRange = false,
  chartHeight = 'h-[200px]' 
}: AdminRevenueTrendChartProps) {
  const formats = useFormat();
  const [range, setRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [isExporting, setIsExporting] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const t = useTranslations('adminOverview.chart');

  // If external data is NOT provided, use internal hook
  const { data: internalData, loading: internalLoading } = useAdminRevenueChart(
    range, 
    undefined,
    !externalData && !isExternalRange
  );
  
  const data = externalData || internalData;
  const loading = externalLoading !== undefined ? externalLoading : internalLoading;

  const chartData = (data ?? []).map((point) => ({
    label: !isExternalRange && range === 'quarter' ? formats.monthYear(point.date) : formats.dayMonth(point.date),
    revenue: point.revenue,
  }));

  const handleExport = async () => {
    if (!chartRef.current) return;
    try {
      setIsExporting(true);
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: getComputedStyle(chartRef.current).getPropertyValue('--card').trim(),
        scale: 2,
        logging: false,
        useCORS: true,
        onclone: (clonedDoc) => {
          // Find all elements in the cloned document and strip oklch/lab colors if they exist
          // Although we changed globals.css, Tailwind or other libraries might still inject them.
          const elements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            if (el.style) {
              // Simple cleanup - if any style contains 'oklch' or 'lab', we clear it or try to fallback
              // This is a safety measure.
              const style = el.style as unknown as Record<string, string>;
              const styleKeys = Object.keys(style);
              styleKeys.forEach(key => {
                const val = style[key];
                if (typeof val === 'string' && (val.includes('oklch') || val.includes('lab'))) {
                  style[key] = ''; // Remove problematic style
                }
              });
            }
          }
          
          // Also check for <style> tags and remove oklch/lab definitions
          const styles = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styles.length; i++) {
            let content = styles[i].innerHTML;
            if (content.includes('oklch(') || content.includes('lab(')) {
              // Regex to remove properties using oklch or lab
              content = content.replace(/[a-z-]+\s*:\s*(oklch|lab)\([^)]+\);?/g, '');
              styles[i].innerHTML = content;
            }
          }
        }
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `revenue-chart-${range}-${getExportDateStamp()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      void err;
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="lg:col-span-2 bg-card rounded-2xl p-6 border border-border shadow-sm h-full flex flex-col min-w-0 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-base font-bold text-foreground">{t('revenueTrend')}</h3>
          <p className="text-muted-foreground text-xs font-medium mt-0.5">{t('clinicalEarnings')}</p>
        </div>
        <div className="flex items-center gap-3">
          {!isExternalRange && (
            <Select value={range} onValueChange={(v) => setRange(v as 'week' | 'month' | 'quarter')}>
              <SelectTrigger
                size="sm"
                className="w-[140px] text-xs font-semibold text-muted-foreground border-border bg-surface rounded-lg"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position='popper' side='bottom'>
                <SelectItem value="week">{t('ranges.week')}</SelectItem>
                <SelectItem value="month">{t('ranges.month')}</SelectItem>
                <SelectItem value="quarter">{t('ranges.quarter')}</SelectItem>
              </SelectContent>
            </Select>
          )}
          <button
            onClick={handleExport}
            disabled={isExporting || loading}
            className="flex items-center justify-center gap-2 h-9 px-3 rounded-lg border border-border bg-card text-muted-ink hover:bg-surface transition-colors cursor-pointer text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            title={t('export-hint')}
          >
            <DownloadIcon size={16} />
            <span className="hidden sm:inline">{isExporting ? '...' : t('export')}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-[200px] flex items-center justify-center">
          <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="size-12 rounded-full bg-surface flex items-center justify-center mb-3">
            <UserIcon weight="fill" className="text-muted-foreground text-2xl" />
          </div>
          <p className="text-sm text-muted-foreground">{t('noActivity')}</p>
        </div>
      ) : (
        <div ref={chartRef} className="pt-2 bg-card pb-2 pr-4 flex-1 min-w-0">
          <ChartContainer config={chartConfig} className={`w-full ${chartHeight}`}>
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--muted)"
              strokeDasharray="0"
            />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontWeight: 600 }}
              dy={6}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontWeight: 600 }}
              tickFormatter={(v: number) =>
                v >= 1_000_000
                  ? `${(v / 1_000_000).toFixed(1)}M`
                  : v >= 1000
                  ? `${(v / 1000).toFixed(0)}K`
                  : `${v}`
              }
              width={48}
            />

            <ChartTooltip
              cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 2' }}
              content={
                <ChartTooltipContent
                  formatter={(value) =>
                    formats.money(Number(value))
                  }
                  labelClassName="font-semibold text-foreground"
                />
              }
            />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="var(--primary)"
              fillOpacity={0.1}
              dot={false}
              activeDot={{
                r: 5,
                fill: 'var(--primary)',
                stroke: 'white',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ChartContainer>
      </div>
      )}
    </div>
  );
}
