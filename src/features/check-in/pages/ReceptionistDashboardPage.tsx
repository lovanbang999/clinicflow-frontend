'use client';

import { useTranslations } from 'next-intl';
import { OverviewCards } from '@/features/check-in/components/dashboard/OverviewCards';
import { SearchCheckIn } from '@/features/check-in/components/dashboard/SearchCheckIn';
import { LiveQueue } from '@/features/check-in/components/dashboard/LiveQueue';
import { UpcomingAppointments } from '@/features/check-in/components/dashboard/UpcomingAppointments';
import { useFormat } from '@/hooks/useFormat';

export default function ReceptionistDashboardPage() {
  const t = useTranslations('receptionistOverview');
  const formats = useFormat();

  return (
    <div className="p-8 space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-foreground">
          {t('greetingTitle', { date: formats.longDate(new Date()) })}
        </h2>
        <p className="text-muted-foreground mt-1">{t('overview')}</p>
      </section>

      <OverviewCards />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SearchCheckIn />
        <LiveQueue />
      </section>

      <UpcomingAppointments />
    </div>
  );
}
