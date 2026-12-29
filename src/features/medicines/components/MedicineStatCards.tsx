'use client';

import { useTranslations } from 'next-intl';
import {
  PillIcon,
  CheckCircleIcon,
  XCircleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { type MedicineStats } from '@/features/medicines/api/admin-medicines';

function SkeletonCard() {
  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-sm animate-pulse">
      <div className="flex justify-between items-start mb-4">
        <div className="size-10 rounded-lg bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-muted" />
        <div className="h-7 w-14 rounded bg-fill-strong" />
      </div>
    </div>
  );
}

type Props = {
  stats?: MedicineStats | null;
  isLoading?: boolean;
};

export function MedicineStatCards({ stats, isLoading }: Props) {
  const tTerm = useTranslations('ui.terms');
  const t = useTranslations('adminMedicines.stats');

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const activePct =
    stats && stats.totalMedicines > 0
      ? Math.round((stats.activeMedicines / stats.totalMedicines) * 100)
      : 0;

  const cards = [
    {
      label: t('totalMedicines'),
      value: stats ? String(stats.totalMedicines) : '—',
      icon: PillIcon,
      bg: 'bg-soft text-primary',
      badge: null,
    },
    {
      label: t('activeMedicines'),
      value: stats ? String(stats.activeMedicines) : '—',
      icon: CheckCircleIcon,
      bg: 'bg-done-soft text-done',
      badge: stats && stats.totalMedicines > 0 ? (
        <span className="flex items-center gap-1 text-done bg-done-soft px-2 py-0.5 rounded-full text-xs font-bold">
          {activePct}%
        </span>
      ) : null,
    },
    {
      label: t('inactiveMedicines'),
      value: stats ? String(stats.inactiveMedicines) : '—',
      icon: XCircleIcon,
      bg: 'bg-surface text-muted-ink',
      badge: null,
    },
    {
      label: t('outOfStockMedicines'),
      value: stats ? String(stats.outOfStockMedicines) : '—',
      icon: WarningCircleIcon,
      bg: 'bg-destructive-soft text-destructive',
      badge: stats && stats.outOfStockMedicines > 0 ? (
        <span className="flex items-center gap-1 text-destructive bg-destructive-soft border border-destructive/25 px-2 py-0.5 rounded-full text-xs font-bold animate-pulse">
          {tTerm('attention')}
        </span>
      ) : null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-card p-6 rounded-2xl shadow-sm border border-border flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className={cn('size-10 rounded-lg flex items-center justify-center', card.bg)}>
                <Icon size={22} weight="fill" />
              </div>
              {card.badge}
            </div>
            <div className="mt-4">
              <p className="text-muted-foreground text-sm font-medium">{card.label}</p>
              <h3 className="text-2xl font-bold text-foreground mt-1 truncate">{card.value}</h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
