'use client';

import {
  useAdminStats,
  useAdminTopDoctors,
  useAdminRevenueChart,
  useAdminTopServices,
  useAdminBookingOverview,
} from '@/features/analytics/hooks/useAdminDashboard';
import { useTranslations } from 'next-intl';
import {
  UsersIcon,
  CalendarBlankIcon,
  CurrencyCircleDollarIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
} from '@phosphor-icons/react';
import * as React from 'react';
import { AdminKpiCard, TrendUpBadge } from '@/features/analytics/components/admin/AdminKpiCard';
import { AdminRevenueTrendChart } from '@/features/analytics/components/admin/AdminRevenueTrendChart';
import { AdminTopDoctors } from '@/features/analytics/components/admin/AdminTopDoctors';
import { AdminTopServices } from '@/features/analytics/components/admin/AdminTopServices';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { AdminServiceDistributionChart } from '@/features/analytics/components/admin/AdminServiceDistributionChart';
import { AdminRevenueByTypeChart } from '@/features/analytics/components/admin/AdminRevenueByTypeChart';
import { AdminAppointmentStatusChart } from '@/features/analytics/components/admin/AdminAppointmentStatusChart';
import { Skeleton } from '@/components/ui/skeleton';
import { DateRange } from 'react-day-picker';
import { startOfMonth, endOfMonth } from 'date-fns';
import { useFormat } from '@/hooks/useFormat';

export default function AdminAnalyticsPage() {
  const formats = useFormat();
  const t = useTranslations('adminAnalytics');

  // Default to current month
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  // Convert DateRange to Api DateRange
  const apiRange = React.useMemo(() => ({
    from: date?.from?.toISOString(),
    to: date?.to?.toISOString(),
  }), [date]);

  const { data: stats, loading: loadingStats } = useAdminStats(apiRange);
  const { data: topDoctors, loading: loadingTopDoctors } = useAdminTopDoctors(apiRange, 10);
  const { data: topServices, loading: loadingTopServices } = useAdminTopServices(apiRange, 10);
  const { data: bookingOverview, loading: loadingBooking } = useAdminBookingOverview(apiRange);
  const { data: revenueData, loading: loadingRevenue } = useAdminRevenueChart('month', apiRange);

  return (
    <div className="px-4 sm:px-8 py-6 space-y-6 mx-auto min-w-0 overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-soft text-primary flex items-center justify-center">
            <ClipboardTextIcon size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">{t('title')}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{t('subtitle')}</p>
          </div>
        </div>

        <DateRangePicker date={date} setDate={setDate} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-7 w-1/2" />
            </div>
          ))
        ) : (
          <>
            <AdminKpiCard
              icon={UsersIcon}
              iconBg="bg-soft"
              iconColor="text-primary"
              title={t('kpi.totalUsers')}
              value={formats.number(stats?.totalUsers ?? 0)}
              badge={<TrendUpBadge value={`+${stats?.trends.newPatientsThisMonth ?? 0}`} />}
              sub={t('kpi.doctorsCount', { count: stats?.totalDoctors ?? 0 })}
            />
            <AdminKpiCard
              icon={CalendarBlankIcon}
              iconBg="bg-warn-soft"
              iconColor="text-warn"
              title={t('kpi.totalBookings')}
              value={formats.number(stats?.totalBookings ?? 0)}
              sub={t('kpi.allTime')}
            />
            <AdminKpiCard
              icon={CheckCircleIcon}
              iconBg="bg-soft"
              iconColor="text-primary"
              title={t('kpi.growthRate')}
              value={`${stats?.trends.revenueGrowthPct ?? 0}%`}
              badge={<TrendUpBadge value={t('kpi.revenueGrowth')} />}
              sub={t('kpi.comparedToLastMonth')}
            />
            <AdminKpiCard
              icon={CurrencyCircleDollarIcon}
              iconBg="bg-done-soft"
              iconColor="text-done"
              title={t('kpi.totalRevenue')}
              value={formats.shortMoney(stats?.totalRevenue ?? 0)}
              badge={<TrendUpBadge value={`+${stats?.trends.revenueGrowthPct ?? 0}%`} />}
              sub={t('kpi.thisMonth', { amount: formats.shortMoney(stats?.trends.currentMonthRevenue ?? 0) })}
            />
          </>
        )}
      </div>

      {/* Revenue Trend - Main Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 h-full min-w-0">
          <AdminRevenueTrendChart 
            data={revenueData} 
            loading={loadingRevenue} 
            isExternalRange={!!date?.from}
            chartHeight="h-full min-h-[300px]"
          />
        </div>
        
        <div className="h-full min-w-0">
          <AdminAppointmentStatusChart 
            overview={bookingOverview} 
            loading={loadingBooking} 
          />
        </div>
      </div>

      {/* Row 3: Service Distribution & Revenue Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="min-w-0 h-full">
          <AdminServiceDistributionChart 
            services={topServices} 
            loading={loadingTopServices} 
          />
        </div>
        <div className="min-w-0 h-full">
          <AdminRevenueByTypeChart 
            revenueByType={stats?.revenueByType}
            loading={loadingStats}
          />
        </div>
      </div>

      {/* Row 4: Rankings (Top 10) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="min-w-0 h-full">
          {loadingTopDoctors ? (
            <div className="bg-card rounded-2xl border border-border p-5 space-y-3 h-full">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
            </div>
          ) : (
            <AdminTopDoctors doctors={topDoctors ?? []} />
          )}
        </div>

        <div className="min-w-0 h-full">
          {loadingTopServices ? (
            <div className="bg-card rounded-2xl border border-border p-5 space-y-3 h-full">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
            </div>
          ) : (
            <AdminTopServices services={topServices ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
