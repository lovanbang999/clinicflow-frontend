'use client';

import React from 'react';
import { useTranslations } from 'next-intl';

import { TrendUpIcon, TrendDownIcon } from '@phosphor-icons/react';

// Badges
export function TrendUpBadge({ value }: { value: string }) {
  return (
    <span className="flex items-center gap-0.5 text-done bg-done-soft px-2 py-0.5 rounded-full text-xs font-bold">
      <TrendUpIcon className="text-xs" />
      {value}
    </span>
  );
}

export function TrendDownBadge({ value }: { value: string }) {
  return (
    <span className="flex items-center gap-0.5 text-destructive bg-destructive-soft px-2 py-0.5 rounded-full text-xs font-bold">
      <TrendDownIcon className="text-xs" />
      {value}
    </span>
  );
}

export function StableBadge() {
  const t = useTranslations('common');
  return (
    <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded-full text-xs font-bold">
      {t('noChange')}
    </span>
  );
}

// KPI Card
interface AdminKpiCardProps {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  title: string;
  value: string;
  badge?: React.ReactNode;
  sub?: string;
}

export function AdminKpiCard({
  icon: Icon,
  iconBg,
  iconColor,
  title,
  value,
  badge,
  sub,
}: AdminKpiCardProps) {
  return (
    <div className="bg-card p-5 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div
          className={`size-10 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center`}
        >
          <Icon weight="fill" className="text-[20px]" />
        </div>
        {badge}
      </div>
      <div>
        <p className="text-muted-foreground text-xs font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-foreground mt-1 leading-none">{value}</h3>
        {sub && <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>}
      </div>
    </div>
  );
}
