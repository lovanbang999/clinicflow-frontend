'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { Card } from '@/components/ui/card';
import { useTranslations } from 'next-intl';
import { Invoice } from '@/features/billing/api/billing';

export function InvoicePatientInfo({ invoice }: { invoice: Invoice }) {
  const t = useTranslations('receptionistBilling.detail');
  const doctorName = useDoctorName();

  return (
    <Card className="rounded-2xl border border-border shadow-sm p-5 space-y-4 cursor-pointer">
      <h3 className="font-semibold text-foreground border-b border-border pb-2">{t('patientInfoTitle')}</h3>
      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-3">
          <span className="text-muted-foreground col-span-1">{t('patientLabels.name')}</span>
          <span className="font-medium text-foreground col-span-2">{invoice.booking?.patientProfile?.fullName || '—'}</span>
        </div>
        <div className="grid grid-cols-3">
          <span className="text-muted-foreground col-span-1">{t('patientLabels.code')}</span>
          <span className="font-medium text-foreground col-span-2">{invoice.booking?.patientProfile?.patientCode || '—'}</span>
        </div>
        <div className="grid grid-cols-3">
          <span className="text-muted-foreground col-span-1">{t('patientLabels.phone')}</span>
          <span className="text-foreground col-span-2">{invoice.booking?.patientProfile?.phone || '—'}</span>
        </div>
        <div className="grid grid-cols-3 pt-2 border-t border-border">
          <span className="text-muted-foreground col-span-1">{t('patientLabels.doctor')}</span>
          <span className="text-foreground col-span-2">{doctorName(invoice.booking?.doctor?.fullName) || '—'}</span>
        </div>
      </div>
    </Card>
  );
}
