'use client';

import { Badge as UiBadge } from '@/components/ui/badge';
import { InvoiceStatus } from '@/features/billing/api/billing';
import { useTranslations } from 'next-intl';

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
  className?: string;
}

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
  const t = useTranslations('receptionistBilling.status');

  const getStatusConfig = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.DRAFT:
        return {
          label: t('draft'),
          className: 'bg-muted text-muted-ink border-border hover:bg-fill-strong',
        };
      case InvoiceStatus.OPEN:
        return {
          label: t('open'),
          className: 'bg-soft text-primary border-primary/25 hover:bg-soft',
        };
      case InvoiceStatus.ISSUED:
        return {
          label: t('issued'),
          className: 'bg-warn-soft text-warn border-warn/25 hover:bg-warn-soft',
        };
      case InvoiceStatus.PAID:
        return {
          label: t('paid'),
          className: 'bg-done-soft text-done border-done/25 hover:bg-done-soft',
        };
      default:
        return {
          label: status,
          className: '',
        };
    }
  };

  const { label, className: statusClass } = getStatusConfig(status);

  return (
    <UiBadge className={`${statusClass} cursor-pointer transition-colors ${className}`}>
      {label}
    </UiBadge>
  );
}
