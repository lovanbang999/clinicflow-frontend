'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarCheckIcon,
  UserCheckIcon,
  HourglassIcon,
  CheckCircleIcon
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useReceptionistDashboard } from '@/features/check-in/hooks/useReceptionistDashboard';
import { BookingStatus } from '@/types';

export function OverviewCards() {
  const t = useTranslations('receptionistOverview.stats');
  const { stats, loadingStats, queueRecords } = useReceptionistDashboard();

  if (loadingStats && !stats) {
    return (
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </section>
    );
  }

  const totalToday = stats?.total.value ?? 0;

  const waitingCheckIn = stats?.confirmed?.value ?? 0;
  const completedToday = stats?.completed?.value ?? 0;
  // The queue list also returns the visits that are over
  const inQueueCount = queueRecords.filter(
    (record) => record.booking.status !== BookingStatus.COMPLETED,
  ).length;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Appointments */}
      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-5 cursor-pointer hover:shadow-md transition-shadow">
        <div className="w-12 h-12 bg-soft text-primary rounded-xl flex items-center justify-center shrink-0">
          <CalendarCheckIcon className="h-6 w-6" weight="fill" />
        </div>
        <div>
          <p className="text-3xl font-bold text-foreground">{totalToday}</p>
          <p className="text-sm font-medium text-muted-foreground">{t('totalAppointments')}</p>
        </div>
      </div>

      {/* Waiting for Check-in (Confirmed) */}
      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-5 cursor-pointer hover:shadow-md transition-shadow">
        <div className="w-12 h-12 bg-warn-soft text-warn rounded-xl flex items-center justify-center shrink-0">
          <HourglassIcon className="h-6 w-6" weight="fill" />
        </div>
        <div>
          <p className="text-3xl font-bold text-foreground">{waitingCheckIn}</p>
          <p className="text-sm font-medium text-muted-foreground">{t('waiting')}</p>
        </div>
      </div>

      {/* In Queue / Checked In */}
      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-5 cursor-pointer hover:shadow-md transition-shadow">
        <div className="w-12 h-12 bg-soft text-primary rounded-xl flex items-center justify-center shrink-0">
          <UserCheckIcon className="h-6 w-6" weight="fill" />
        </div>
        <div>
          <p className="text-3xl font-bold text-foreground">{inQueueCount}</p>
          <p className="text-sm font-medium text-muted-foreground">{t('inQueue')}</p>
        </div>
      </div>

      {/* Completed */}
      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-5 cursor-pointer hover:shadow-md transition-shadow">
        <div className="w-12 h-12 bg-done-soft text-done rounded-xl flex items-center justify-center shrink-0">
          <CheckCircleIcon className="h-6 w-6" weight="fill" />
        </div>
        <div>
          <p className="text-3xl font-bold text-foreground">{completedToday}</p>
          <p className="text-sm font-medium text-muted-foreground">{t('completed')}</p>
        </div>
      </div>
    </section>
  );
}
