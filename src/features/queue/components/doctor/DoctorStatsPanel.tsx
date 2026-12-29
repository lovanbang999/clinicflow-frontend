'use client';

import { useApiData } from '@/hooks/useApiData';
import { medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import {
  UsersIcon,
  UserCheckIcon,
  HourglassHighIcon,
  WarningCircleIcon,
  TimerIcon,
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslations } from 'next-intl';
import { StatCard } from '@/components/ui/StatCard';

interface DoctorStatsPanelProps {
  avgWaitMins: number;
  /** Changes when the queue does, so the counters are read again. */
  queueVersion: string;
}

export function DoctorStatsPanel({ avgWaitMins, queueVersion }: DoctorStatsPanelProps) {
  const t = useTranslations('doctorWorkspace.queueView');
  const isHigh = avgWaitMins > 30;
  const { data } = useApiData(medicalRecordsApi.getDoctorStats, null, [queueVersion]);

  if (!data) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-card rounded-xl border border-border p-4 shadow-sm flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-6 w-12 mb-1" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const { patientsSeenToday, totalPatientsSeen, pendingActive, abnormalResultsToday } = data;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <StatCard
        icon={<HourglassHighIcon size={20} weight="fill" />}
        iconBg="bg-soft text-primary"
        label={t('statsPanel.waiting')}
        value={pendingActive}
      />
      <StatCard
        icon={<UserCheckIcon size={20} weight="fill" />}
        iconBg="bg-done-soft text-done"
        label={t('statsPanel.completedToday')}
        value={patientsSeenToday}
      />
      <StatCard
        icon={<WarningCircleIcon size={20} weight="fill" />}
        iconBg="bg-destructive-soft text-destructive"
        label={t('statsPanel.abnormalResults')}
        value={abnormalResultsToday}
      />
      <StatCard
        icon={<UsersIcon size={20} weight="fill" />}
        iconBg="bg-lab-soft text-lab"
        label={t('statsPanel.totalPatients')}
        value={totalPatientsSeen}
      />
      <StatCard
        icon={<TimerIcon size={20} weight="fill" />}
        iconBg={isHigh ? 'bg-destructive-soft text-destructive' : 'bg-soft text-primary'}
        label={t('statsPanel.avgWaitTime')}
        value={
          <span className={isHigh ? 'text-destructive' : 'text-foreground'}>
            {avgWaitMins} {t('minutes')}
          </span>
        }
        borderClass={isHigh ? 'border-destructive/25' : 'border-border'}
      />
    </div>
  );
}
