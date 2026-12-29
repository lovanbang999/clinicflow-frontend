'use client';

import { useTranslations } from 'next-intl';
import {
  useAdminStats,
  useAdminTopDoctors,
  useAdminTopServices,
} from '@/features/analytics/hooks/useAdminDashboard';
import { StableBadge, TrendUpBadge, TrendDownBadge, AdminKpiCard } from '@/features/analytics/components/admin/AdminKpiCard';
import { AdminRecentActivity } from '@/features/analytics/components/admin/AdminRecentActivity';
import { AdminRevenueTrendChart } from '@/features/analytics/components/admin/AdminRevenueTrendChart';
import { AdminTopDoctors } from '@/features/analytics/components/admin/AdminTopDoctors';
import { AdminTopServices } from '@/features/analytics/components/admin/AdminTopServices';
import { CalendarCheckIcon, CurrencyCircleDollarIcon, UsersIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';

export default function AdminDashboardPage() {
  const t = useTranslations('adminOverview');
  const formats = useFormat();

  // Each section loads its own data independently
  const { data: stats, loading: statsLoading } = useAdminStats();
  const { data: topDoctors, loading: topDoctorsLoading } = useAdminTopDoctors();
  const { data: topServices, loading: topServicesLoading } = useAdminTopServices();


  // KPI Cards data
  const kpis = [
    {
      icon: UsersIcon,
      iconBg: 'bg-soft',
      iconColor: 'text-primary',
      title: t('kpi.totalPatients'),
      value: stats ? formats.number(stats.totalUsers) : '0',
      badge: stats ? (
        ((current, last) => {
          if (last === 0) return <StableBadge />;
          const pct = Math.round(((current - last) / last) * 100);
          if (pct > 0) return <TrendUpBadge value={`${pct}%`} />;
          if (pct < 0) return <TrendDownBadge value={`${Math.abs(pct)}%`} />;
          return <StableBadge />;
        })(stats.trends.newPatientsThisMonth, stats.trends.newPatientsLastMonth)
      ) : <StableBadge />,
      sub: stats ? t('kpi.thisMonth', { count: stats.trends.newPatientsThisMonth }) : '...',
    },
    {
      icon: CalendarCheckIcon,
      iconBg: 'bg-soft',
      iconColor: 'text-primary',
      title: t('kpi.totalBookings'),
      value: stats ? formats.number(stats.totalBookings) : '0',
      badge: stats ? (
        ((current, last) => {
          if (last === 0) return <StableBadge />;
          const pct = Math.round(((current - last) / last) * 100);
          if (pct > 0) return <TrendUpBadge value={`${pct}%`} />;
          if (pct < 0) return <TrendDownBadge value={`${Math.abs(pct)}%`} />;
          return <StableBadge />;
        })(stats.trends.newBookingsThisMonth, stats.trends.newBookingsLastMonth)
      ) : <StableBadge />,
      sub: stats ? t('kpi.thisMonth', { count: stats.trends.newBookingsThisMonth }) : '...',
    },
    {
      icon: CurrencyCircleDollarIcon,
      iconBg: 'bg-warn-soft',
      iconColor: 'text-warn',
      title: t('kpi.monthlyRevenue'),
      value: stats ? formats.shortMoney(stats.trends.currentMonthRevenue) : formats.shortMoney(0),
      badge: stats ? (
        stats.trends.revenueGrowthPct > 0 
          ? <TrendUpBadge value={`${stats.trends.revenueGrowthPct}%`} /> 
          : stats.trends.revenueGrowthPct < 0 
          ? <TrendDownBadge value={`${Math.abs(stats.trends.revenueGrowthPct)}%`} /> 
          : <StableBadge />
      ) : <StableBadge />,
      sub: t('kpi.thisMonthOnly'),
    },
  ];

  // If ALL sections are loading, show a full-page skeleton
  const allLoading = statsLoading && topDoctorsLoading && topServicesLoading;

  if (allLoading) {
    return (
      <div className="p-6 space-y-5">
        {/* Row 1: KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl p-6 border border-border animate-pulse h-32" />
          ))}
        </div>

        {/* Row 2: Revenue Chart + Booking Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-card rounded-2xl p-6 border border-border animate-pulse h-80" />
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-80" />
        </div>

        {/* Row 3: Admin Monthly Stats + Top Doctors + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-85" />
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-85" />
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-85" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">

      {/* Row 1: KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl p-6 border border-border animate-pulse h-28" />
          ))
          : kpis.map((k) => <AdminKpiCard key={k.title} {...k} />)
        }
      </div>

      {/* Row 2: Revenue Chart (Full width) */}
      <div className="grid grid-cols-1 gap-5">
        {/* Revenue chart fetches its own data internally */}
        <AdminRevenueTrendChart />
      </div>

      {/* Row 3: Top Doctors + Top Services + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {topDoctorsLoading ? (
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-64" />
        ) : (
          <AdminTopDoctors doctors={topDoctors} />
        )}

        {topServicesLoading ? (
          <div className="bg-card rounded-2xl p-6 border border-border animate-pulse h-64" />
        ) : (
          <AdminTopServices services={topServices} />
        )}

        <AdminRecentActivity />
      </div>
    </div>
  );
}
