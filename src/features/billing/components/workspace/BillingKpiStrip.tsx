'use client';

import { 
  HourglassIcon, 
  CheckCircleIcon, 
  CurrencyCircleDollarIcon, 
  FilesIcon 
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkspaceKpis } from '@/features/billing/api/billing';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

interface BillingKpiStripProps {
  kpis: WorkspaceKpis | null;
  isLoading: boolean;
}

export function BillingKpiStrip({ kpis, isLoading }: BillingKpiStripProps) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling');

  if (isLoading || !kpis) {
    return (
      <div className="flex gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-14 flex-1 rounded-2xl" />
        ))}
      </div>
    );
  }

  const items = [
    {
      label: t('kpis.awaiting'),
      value: kpis.awaitingPaymentCount,
      icon: <HourglassIcon size={20} className="text-warn" />,
      unit: t('kpis.unitPatient'),
      color: 'text-warn',
      bgColor: 'bg-warn-soft',
    },
    {
      label: t('kpis.completed'),
      value: kpis.completedPaymentCount,
      icon: <CheckCircleIcon size={20} className="text-done" />,
      unit: t('kpis.unitPatient'),
      color: 'text-done',
      bgColor: 'bg-done-soft',
    },
    {
      label: t('kpis.revenue'),
      value: kpis.totalRevenue,
      icon: <CurrencyCircleDollarIcon size={20} className="text-primary" />,
      unit: t('kpis.unitCurrency'),
      color: 'text-primary',
      bgColor: 'bg-soft',
      isCurrency: true,
    },
    {
      label: t('kpis.invoiceValue'),
      value: kpis.totalInvoicesValue,
      icon: <FilesIcon size={20} className="text-muted-foreground" />,
      unit: t('kpis.unitCurrency'),
      color: 'text-muted-ink',
      bgColor: 'bg-surface',
      isCurrency: true,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-4 mb-6">
      {items.map((item, idx) => (
        <div 
          key={idx} 
          className="flex-1 min-w-[160px] flex items-center gap-3 bg-card p-3 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300"
        >
          <div className={`p-2 rounded-xl ${item.bgColor} shrink-0`}>
            {item.icon}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground truncate">
              {item.label}
            </p>
            <div className="flex items-baseline gap-1">
              <span className={`text-base font-bold ${item.color} tracking-tight`}>
                {item.isCurrency ? formats.number(item.value) : item.value}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {item.unit}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
