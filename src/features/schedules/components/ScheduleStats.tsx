'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarCheckIcon,
  CalendarIcon,
  CalendarXIcon,
  HourglassMediumIcon,
  DotsThreeVerticalIcon,
  InfoIcon,
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useAdminSchedules } from '@/features/schedules/hooks/useAdminSchedules';
import { Skeleton } from '@/components/ui/skeleton';

export function ScheduleStats() {
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('adminSchedules');
  const { stats, loadingStats, fetchStats } = useAdminSchedules();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="p-6 rounded-2xl shadow-sm border-border flex flex-col justify-between py-6 gap-0">
        <div className="flex justify-between items-start">
          <div className="size-10 rounded-lg bg-soft text-primary flex items-center justify-center border border-primary/25">
            <CalendarCheckIcon size={24} weight="fill" />
          </div>
          <Button aria-label={tIcon('more')} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-soft transition-colors cursor-pointer">
            <DotsThreeVerticalIcon size={20} />
          </Button>
        </div>
        <div className="mt-4">
          <p className="text-muted-foreground text-sm font-medium">{t('stats.totalAppointments')}</p>
          {loadingStats ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.totalAppointments || 0}</h3>
          )}
        </div>
      </Card>
      
      <Card className="p-6 rounded-2xl shadow-sm border-border flex flex-col justify-between py-6 gap-0">
        <div className="flex justify-between items-start">
          <div className="size-10 rounded-lg bg-done-soft text-done flex items-center justify-center border border-done/25">
            <CalendarIcon size={24} weight="fill" />
          </div>
          <span className="flex items-center gap-1 text-done bg-done-soft px-2 py-0.5 rounded-full text-xs font-bold">
            +12%
          </span>
        </div>
        <div className="mt-4">
          <p className="text-muted-foreground text-sm font-medium">{t('stats.todaysSlots')}</p>
          {loadingStats ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.todaysSlots || 0}</h3>
          )}
        </div>
      </Card>

      <Card className="p-6 rounded-2xl shadow-sm border-border flex flex-col justify-between py-6 gap-0">
        <div className="flex justify-between items-start">
          <div className="size-10 rounded-lg bg-destructive-soft text-destructive flex items-center justify-center border border-destructive/25">
            <CalendarXIcon size={24} weight="fill" />
          </div>
          <span className="flex items-center gap-1 text-destructive bg-destructive-soft px-2 py-0.5 rounded-full text-xs font-bold">
            {t('stats.low')}
          </span>
        </div>
        <div className="mt-4">
          <p className="text-muted-foreground text-sm font-medium">{t('stats.canceledToday')}</p>
          {loadingStats ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.canceledToday || 0}</h3>
          )}
        </div>
      </Card>

      <Card className="p-6 rounded-2xl shadow-sm border-border flex flex-col justify-between py-6 gap-0">
        <div className="flex justify-between items-start">
          <div className="size-10 rounded-lg bg-warn-soft text-warn flex items-center justify-center border border-warn/25">
            <HourglassMediumIcon size={24} weight="fill" />
          </div>
          <Button aria-label={tIcon('more')} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-warn-soft transition-colors cursor-pointer">
            <InfoIcon size={20} />
          </Button>
        </div>
        <div className="mt-4">
          <p className="text-muted-foreground text-sm font-medium">{t('stats.avgWaitTime')}</p>
          {loadingStats ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.avgWaitTime || 0}m</h3>
          )}
        </div>
      </Card>
    </div>
  );
}
