'use client';

import { useTranslations } from 'next-intl';
import { InvoiceType } from '@/features/billing/api/billing';
import { FileTextIcon, PulseIcon, ReceiptIcon } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';

export function PatientInvoiceTypeBadge({ type }: { type: InvoiceType }) {
  const t = useTranslations('patientOverview');
  switch (type) {
    case InvoiceType.CONSULTATION:
      return (
        <Badge className="bg-soft hover:bg-soft text-primary border-primary/25 flex items-center gap-1.5 py-0.5 px-2.5 rounded-lg capitalize whitespace-nowrap shrink-0">
          <PulseIcon size={12} className="shrink-0" />
          {t('invoiceTypes.consultation')}
        </Badge>
      );
    case InvoiceType.SERVICE:
      return (
        <Badge className="bg-done-soft hover:bg-done-soft text-done border-done/25 flex items-center gap-1.5 py-0.5 px-2.5 rounded-lg capitalize whitespace-nowrap shrink-0">
          <FileTextIcon size={12} className="shrink-0" />
          {t('invoiceTypes.service')}
        </Badge>
      );
    case InvoiceType.PHARMACY:
      return (
        <Badge className="bg-warn-soft hover:bg-warn-soft text-warn border-warn/25 flex items-center gap-1.5 py-0.5 px-2.5 rounded-lg capitalize whitespace-nowrap shrink-0">
          <ReceiptIcon size={12} className="shrink-0" />
          {t('invoiceTypes.pharmacy')}
        </Badge>
      );
    default:
      return <Badge variant="outline" className="whitespace-nowrap">{type}</Badge>;
  }
}
