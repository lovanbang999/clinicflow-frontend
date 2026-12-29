'use client';

import { Fragment } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorHeatmap } from '@/features/analytics/hooks/useDoctorAnalytics';
import { CardShell, CardTitle } from './SharedComponents';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

// Clinic working hours to display (indices match hour 0-23)
const DISPLAY_HOURS = [7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18];
// Mapping: column index 0=Mon(1)…5=Sat(6), 6=Sun(0)
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];

function HeatmapCell({ val, max }: { val: number; max: number }) {
  const t = useTranslations('doctorWorkspace');
  const pct = max > 0 ? val / max : 0;
  let bg = 'var(--muted)';
  let color = 'var(--muted-ink)';
  if (pct >= 0.5) { bg = 'var(--primary)'; color = 'var(--primary-foreground)'; }
  else if (pct >= 0.25) { bg = 'color-mix(in srgb, var(--primary) 25%, var(--card))'; color = 'var(--foreground)'; }
  else if (val > 0) { bg = 'var(--soft)'; color = 'var(--primary)'; }
  return (
    <div
      className="h-5 rounded flex items-center justify-center text-xs font-medium transition-colors"
      style={{ background: bg, color }}
      title={t('analytics.heatmap.tooltip', { count: val })}
    >
      {val || ''}
    </div>
  );
}

export function HeatmapCard() {
  const { data, isLoading } = useDoctorHeatmap();
  const formats = useFormat();
  const t = useTranslations('doctorWorkspace');

  // Day labels: backend returns Sun=0…Sat=6; rearrange to Mon–Sun for layout
  const DAY_LABELS = DOW_ORDER.map((day) => formats.weekday(new Date(Date.UTC(2023, 0, 1 + day, 5))));

  // Find the global max for normalising the colour scale
  const max = Math.max(
    1,
    ...DISPLAY_HOURS.flatMap((hr) => DOW_ORDER.map((dow) => data[hr]?.[dow] ?? 0)),
  );

  return (
    <CardShell>
      <CardTitle title={t('analytics.heatmap.title')} sub={t('analytics.heatmap.sub')} />
      {isLoading ? (
        <Skeleton className="h-44 w-full rounded-xl" />
      ) : (
        <>
          <div
            className="grid gap-0.5"
            style={{ gridTemplateColumns: '32px repeat(7, 1fr)' }}
          >
            {/* Header row */}
            <div />
            {DAY_LABELS.map((d) => (
              <div key={d} className="text-xs text-muted-foreground text-center pb-1">
                {d}
              </div>
            ))}
            {/* Data rows */}
            {DISPLAY_HOURS.map((hr) => (
              <Fragment key={hr}>
                <div className="text-xs text-muted-foreground flex items-center justify-end pr-1">
                  {hr}h
                </div>
                {DOW_ORDER.map((dow) => (
                  <HeatmapCell key={dow} val={data[hr]?.[dow] ?? 0} max={max} />
                ))}
              </Fragment>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <span>{t('analytics.heatmap.less')}</span>
            {['var(--soft)', 'color-mix(in srgb, var(--primary) 25%, var(--card))', 'var(--primary)'].map((c) => (
              <div key={c} className="w-3 h-2 rounded-sm" style={{ background: c }} />
            ))}
            <span>{t('analytics.heatmap.more')}</span>
            <span className="ml-auto">{t('analytics.heatmap.max', { count: max })}</span>
          </div>
        </>
      )}
    </CardShell>
  );
}
