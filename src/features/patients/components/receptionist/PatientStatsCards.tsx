'use client';

import { useTranslations } from 'next-intl';
import {
  UsersThreeIcon,
  UserPlusIcon,
  CalendarCheckIcon,
} from '@phosphor-icons/react';
import { ReceptionistPatientStats } from '@/features/users/api/users';
import { useFormat } from '@/hooks/useFormat';

type StatsCardProps = {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
};

function StatsCard({ label, value, icon, iconBg }: StatsCardProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-muted-foreground text-sm font-medium">{label}</span>
        <div className={`size-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
      <h3 className="text-2xl font-bold text-foreground">{value}</h3>
    </div>
  );
}

type PatientStatsCardsProps = {
  stats: ReceptionistPatientStats | null;
  loading: boolean;
};

export function PatientStatsCards({ stats, loading }: PatientStatsCardsProps) {
  const t = useTranslations('receptionistPatients');
  const formats = useFormat();

  const fmt = (n?: number | null) =>
    n != null ? formats.number(n) : '--';

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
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

  const cards = [
    {
      label: t('stats.totalPatients'),
      value: fmt(stats?.totalPatients),
      iconBg: 'bg-soft text-primary',
      icon: <UsersThreeIcon size={22} weight="fill" />,
    },
    {
      label: t('stats.newToday'),
      value: fmt(stats?.newToday),
      iconBg: 'bg-done-soft text-done',
      icon: <UserPlusIcon size={22} weight="fill" />,
    },
    {
      label: t('stats.activeAppointments'),
      value: fmt(stats?.activeAppointments),
      iconBg: 'bg-warn-soft text-warn',
      icon: <CalendarCheckIcon size={22} weight="fill" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => (
        <StatsCard key={card.label} {...card} />
      ))}
    </div>
  );
}
