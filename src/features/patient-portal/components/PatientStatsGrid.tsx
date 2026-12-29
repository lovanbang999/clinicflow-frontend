'use client';

import { useTranslations } from 'next-intl';
import { useApiData } from '@/hooks/useApiData';
import { medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import {
  CalendarCheckIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  ChartBarIcon,
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';

export function PatientStatsGrid() {
  const t = useTranslations('patientOverview');
  const { data, isLoading } = useApiData(medicalRecordsApi.getPatientStats, null);

  if (isLoading || !data) {
    return (
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card p-4 sm:p-6 rounded-2xl shadow-sm border border-border flex flex-col gap-3 sm:gap-4">
            <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl" />
            <div>
              <Skeleton className="h-8 sm:h-10 w-16 mb-2" />
              <Skeleton className="h-3 sm:h-4 w-24" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  const { totalVisits, visitsThisYear, activeBookings, abnormalResults } = data;

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      <div className="bg-card p-4 sm:p-6 rounded-2xl shadow-sm border border-border flex flex-col gap-3 sm:gap-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-soft rounded-xl flex items-center justify-center text-primary">
          <CalendarCheckIcon weight="fill" className="text-xl sm:text-2xl" />
        </div>
        <div>
          <p className="text-2xl sm:text-4xl font-bold text-foreground">{activeBookings}</p>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium">{t('upcomingVisits')}</p>
        </div>
      </div>

      <div className="bg-card p-4 sm:p-6 rounded-2xl shadow-sm border border-border flex flex-col gap-3 sm:gap-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-done-soft rounded-xl flex items-center justify-center text-done">
          <CheckCircleIcon weight="fill" className="text-xl sm:text-2xl" />
        </div>
        <div>
          <p className="text-2xl sm:text-4xl font-bold text-foreground">{visitsThisYear}</p>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium">{t('visitsThisYear')}</p>
        </div>
      </div>

      <div className="bg-card p-4 sm:p-6 rounded-2xl shadow-sm border border-border flex flex-col gap-3 sm:gap-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-destructive-soft rounded-xl flex items-center justify-center text-destructive">
          <WarningCircleIcon weight="fill" className="text-xl sm:text-2xl" />
        </div>
        <div>
          <p className="text-2xl sm:text-4xl font-bold text-foreground">{abnormalResults}</p>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium">{t('abnormalResults')}</p>
        </div>
      </div>

      <div className="bg-card p-4 sm:p-6 rounded-2xl shadow-sm border border-border flex flex-col gap-3 sm:gap-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-lab-soft rounded-xl flex items-center justify-center text-lab">
          <ChartBarIcon weight="fill" className="text-xl sm:text-2xl" />
        </div>
        <div>
          <p className="text-2xl sm:text-4xl font-bold text-foreground">{totalVisits}</p>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium">{t('totalVisits')}</p>
        </div>
      </div>
    </section>
  );
}
