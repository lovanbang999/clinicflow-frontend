'use client';

import { useTranslations } from 'next-intl';
import { usePatientTotalSpending } from '@/features/analytics/hooks/usePatientAnalytics';
import { Skeleton } from '@/components/ui/skeleton';
import { CurrencyCircleDollarIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';

export function PatientSpendingCard() {
  const t = useTranslations('patientOverview');
  const formats = useFormat();
  const { data, isLoading } = usePatientTotalSpending();

  if (isLoading) return <Skeleton className="h-28 w-full rounded-2xl" />;

  return (
    <div className="bg-card rounded-2xl p-5 shadow-sm border border-border flex flex-col gap-3">
      <div className="w-10 h-10 bg-warn-soft rounded-xl flex items-center justify-center text-warn">
        <CurrencyCircleDollarIcon weight="fill" className="text-2xl" />
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground">
          {data ? formats.shortMoney(data.thisYear) : formats.shortMoney(0)}
        </p>
        <p className="text-sm text-muted-foreground font-medium">{t('spendingThisYear')}</p>
        {data && data.total > 0 && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('spendingTotal')}: <span className="font-semibold">{formats.shortMoney(data.total)}</span>
          </p>
        )}
      </div>
    </div>
  );
}
