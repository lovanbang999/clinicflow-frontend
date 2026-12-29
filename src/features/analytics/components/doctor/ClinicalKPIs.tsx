'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorClinicalKPIs } from '@/features/analytics/hooks/useDoctorAnalytics';
import { COLORS } from './constants';
import { CardShell, CardTitle } from './SharedComponents';
import { useTranslations } from 'next-intl';

export function ClinicalKPIs() {
  const { data, isLoading } = useDoctorClinicalKPIs();
  const t = useTranslations('doctorWorkspace');

  const kpis = [
    {
      label: t('analytics.clinicalKPIs.avgWaitTime'),
      value: data ? t('analytics.minutes', { count: data.avgWaitMinutes }) : '—',
      pct: Math.min(data?.avgWaitMinutes ?? 0, 60),
      maxRef: 60,
      color: COLORS.AMBER,
      hint: t('analytics.clinicalKPIs.avgWaitTimeHint'),
    },
    {
      label: t('analytics.clinicalKPIs.returnRate'),
      value: data ? `${data.returnRate}%` : '—',
      pct: data?.returnRate ?? 0,
      maxRef: 100,
      color: COLORS.GREEN,
      hint: t('analytics.clinicalKPIs.returnRateHint'),
    },
    {
      label: t('analytics.clinicalKPIs.labOrderRate'),
      value: data ? `${data.labOrderRate}%` : '—',
      pct: data?.labOrderRate ?? 0,
      maxRef: 100,
      color: COLORS.PURPLE,
      hint: t('analytics.clinicalKPIs.labOrderRateHint'),
    },
    {
      label: t('analytics.clinicalKPIs.icdUsageRate'),
      value: data ? `${data.icdUsageRate}%` : '—',
      pct: data?.icdUsageRate ?? 0,
      maxRef: 100,
      color: COLORS.TEAL,
      hint: t('analytics.clinicalKPIs.icdUsageRateHint'),
    },
    {
      label: t('analytics.clinicalKPIs.newPatientRate'),
      value: data ? `${data.newPatientRate}%` : '—',
      pct: data?.newPatientRate ?? 0,
      maxRef: 100,
      color: COLORS.CORAL,
      hint: t('analytics.clinicalKPIs.newPatientRateHint'),
    },
    {
      label: t('analytics.clinicalKPIs.followUpRate'),
      value: data ? `${data.followUpRate}%` : '—',
      pct: data?.followUpRate ?? 0,
      maxRef: 100,
      color: COLORS.BLUE,
      hint: t('analytics.clinicalKPIs.followUpRateHint'),
    },
  ];

  return (
    <CardShell>
      <CardTitle title={t('analytics.clinicalKPIs.title')} sub={t('analytics.clinicalKPIs.sub')} />
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-8 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {kpis.map((k, i) => (
            <div key={i} className="flex items-center gap-3" title={k.hint}>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1">{k.label}</div>
                <div className="h-[5px] bg-muted rounded-full">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.round((k.pct / k.maxRef) * 100)}%`,
                      background: k.color,
                    }}
                  />
                </div>
              </div>
              <div className="text-xs font-semibold text-foreground w-16 text-right shrink-0">
                {k.value}
              </div>
            </div>
          ))}
          {data && (
            <p className="text-xs text-muted-foreground pt-1">
              {t('analytics.clinicalKPIs.meta', { bookings: data.meta.totalBookings, records: data.meta.totalRecords })}
            </p>
          )}
        </div>
      )}
    </CardShell>
  );
}
