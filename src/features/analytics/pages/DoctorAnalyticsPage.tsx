'use client';

import { useTranslations } from 'next-intl';
import { DoctorAnalyticsPanel } from '@/features/analytics/components/DoctorAnalyticsPanel';

export default function DoctorAnalyticsPage() {
  const t = useTranslations('doctorWorkspace');

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {t('analyticsTitle')}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {t('analyticsDesc')}
        </p>
      </div>

      <DoctorAnalyticsPanel />
    </div>
  );

}
