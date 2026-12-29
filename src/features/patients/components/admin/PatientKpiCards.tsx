'use client';

import { useTranslations } from 'next-intl';
import {
  UsersThreeIcon,
  UserPlusIcon,
  CalendarBlankIcon,
  CalendarCheckIcon,
  ArrowUpIcon,
} from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';

export type PatientKpiData = {
  totalPatients?: number | null;
  newThisMonth?: number | null;
  patientsToday?: number | null;
  activeAppointments?: number | null;
  totalPatientsTrend?: number | null;
  newThisMonthTrend?: number | null;
  patientsTodayTrend?: number | null;
  activeAppointmentsTrend?: number | null;
};

type KpiCardProps = {
  label: string;
  value: string;
  trend?: string | null;
  icon: React.ReactNode;
  iconBg: string;
  trendPositive?: boolean;
};

function KpiCard({ label, value, trend, icon, iconBg, trendPositive }: KpiCardProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-muted-foreground text-sm font-medium">{label}</span>
        <div className={`size-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-2">
        <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        {trend && (
          <span
            className={`text-xs font-bold mb-1 flex items-center gap-0.5 ${
              trendPositive ? 'text-done' : 'text-destructive'
            }`}
          >
            <ArrowUpIcon
              size={12}
              className={trendPositive ? '' : 'rotate-180'}
            />
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

type PatientKpiCardsProps = {
  data?: PatientKpiData | null;
  loading?: boolean;
};

export function PatientKpiCards({ data, loading }: PatientKpiCardsProps) {
  const t = useTranslations('adminPatients');
  const formats = useFormat();

  const fmt = (n?: number | null) =>
    n != null ? formats.number(n) : '--';

  const fmtTrend = (n?: number | null) => (n != null ? `${Math.abs(n)}%` : null);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-card rounded-2xl border border-border shadow-sm p-6 animate-pulse"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 bg-fill-strong rounded w-32" />
              <div className="size-10 bg-fill-strong rounded-xl" />
            </div>
            <div className="h-8 bg-fill-strong rounded w-24" />
          </div>
        ))}
      </div>
    );
  }

  const cards: KpiCardProps[] = [
    {
      label: t('kpi.totalPatients'),
      value: fmt(data?.totalPatients),
      trend: fmtTrend(data?.totalPatientsTrend),
      trendPositive: (data?.totalPatientsTrend ?? 0) >= 0,
      iconBg: 'bg-soft text-primary',
      icon: <UsersThreeIcon size={22} weight="fill" />,
    },
    {
      label: t('kpi.newThisMonth'),
      value: fmt(data?.newThisMonth),
      trend: fmtTrend(data?.newThisMonthTrend),
      trendPositive: (data?.newThisMonthTrend ?? 0) >= 0,
      iconBg: 'bg-done-soft text-done',
      icon: <UserPlusIcon size={22} weight="fill" />,
    },
    {
      label: t('kpi.patientsToday'),
      value: fmt(data?.patientsToday),
      trend: fmtTrend(data?.patientsTodayTrend),
      trendPositive: (data?.patientsTodayTrend ?? 0) >= 0,
      iconBg: 'bg-soft text-primary',
      icon: <CalendarBlankIcon size={22} weight="fill" />,
    },
    {
      label: t('kpi.activeAppointments'),
      value: fmt(data?.activeAppointments),
      trend: fmtTrend(data?.activeAppointmentsTrend),
      trendPositive: (data?.activeAppointmentsTrend ?? 0) >= 0,
      iconBg: 'bg-warn-soft text-warn',
      icon: <CalendarCheckIcon size={22} weight="fill" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
}
