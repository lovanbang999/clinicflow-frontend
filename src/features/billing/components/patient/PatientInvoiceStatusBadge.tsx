'use client';

import { InvoiceStatus } from '@/features/billing/api/billing';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { CheckCircleIcon, ClockIcon, XCircleIcon } from '@phosphor-icons/react';

export function PatientInvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const t = useTranslations('receptionistBilling.status');

  switch (status) {
    case InvoiceStatus.PAID:
      return (
        <Badge className="bg-done-soft text-done border-done/25 hover:bg-done-soft flex items-center gap-1.5 py-1 px-2.5 rounded-full capitalize whitespace-nowrap shrink-0">
          <CheckCircleIcon weight="fill" className="shrink-0" />
          {t('paid')}
        </Badge>
      );
    case InvoiceStatus.DRAFT:
    case InvoiceStatus.OPEN:
    case InvoiceStatus.ISSUED:
      return (
        <Badge className="bg-warn-soft text-warn border-warn/25 hover:bg-warn-soft flex items-center gap-1.5 py-1 px-2.5 rounded-full capitalize whitespace-nowrap shrink-0">
          <ClockIcon weight="fill" className="shrink-0" />
          {t('open')}
        </Badge>
      );
    case InvoiceStatus.CANCELLED:
      return (
        <Badge className="bg-surface text-muted-foreground border-border hover:bg-muted flex items-center gap-1.5 py-1 px-2.5 rounded-full capitalize whitespace-nowrap shrink-0">
          <XCircleIcon weight="fill" className="shrink-0" />
          {t('cancelled')}
        </Badge>
      );
    default:
      return <Badge variant="outline" className="whitespace-nowrap">{status}</Badge>;
  }
}
