'use client';

import { useTranslations } from 'next-intl';
import { UsersIcon, UserPlusIcon, WifiHighIcon, ProhibitIcon } from '@phosphor-icons/react';
import { AdminUserStats as AdminUserStatsType } from '@/types';
import { useFormat } from '@/hooks/useFormat';

interface AdminUserStatsProps {
  stats: AdminUserStatsType | null;
  loadingStats: boolean;
}

export function AdminUserStats({ stats, loadingStats }: AdminUserStatsProps) {
  const formats = useFormat();
  const t = useTranslations('adminUsers');

  const statCards = [
    {
      label: t('stats.totalUsers'),
      value: loadingStats ? '...' : formats.number(stats?.totalUsers || 0),
      icon: UsersIcon,
      iconBg: 'bg-soft text-primary',
      badge: { text: t('stats.now'), variant: 'neutral' as const },
    },
    {
      label: t('stats.newToday'),
      value: loadingStats ? '...' : '---',
      icon: UserPlusIcon,
      iconBg: 'bg-done-soft text-done',
      badge: { text: t('stats.now'), variant: 'neutral' as const },
    },
    {
      label: t('stats.activeNow'),
      value: loadingStats ? '...' : formats.number(stats?.activeUsers || 0),
      icon: WifiHighIcon,
      iconBg: 'bg-lab-soft text-lab',
      badge: { text: t('stats.now'), variant: 'neutral' as const },
    },
    {
      label: t('stats.suspended'),
      value: loadingStats ? '...' : formats.number(stats?.inactiveUsers || 0),
      icon: ProhibitIcon,
      iconBg: 'bg-destructive-soft text-destructive',
      badge: { text: t('stats.alert'), variant: 'alert' as const },
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-card p-6 rounded-2xl shadow-sm border border-border flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <div
                className={`size-10 rounded-lg flex items-center justify-center ${card.iconBg}`}
              >
                <Icon size={22} weight="fill" />
              </div>
              {card.badge.variant === 'neutral' && (
                <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded-full text-xs font-bold">
                  {card.badge.text}
                </span>
              )}
              {card.badge.variant === 'alert' && (
                <span className="text-destructive bg-destructive-soft px-2 py-0.5 rounded-full text-xs font-bold">
                  {card.badge.text}
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-muted-foreground text-sm font-medium">{card.label}</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{card.value}</h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
