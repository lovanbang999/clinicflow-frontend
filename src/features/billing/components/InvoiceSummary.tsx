'use client';

import { Card } from '@/components/ui/card';
import { useTranslations } from 'next-intl';
import { Invoice } from '@/features/billing/api/billing';
import { useFormat } from '@/hooks/useFormat';

export function InvoiceSummary({ invoice }: { invoice: Invoice }) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.detail');

  const totalA = Number(invoice.totalAmount || 0);
  // Calculate paidAmount from payments array to ensure it's always accurate even if root field is lagging
  const paidA = invoice.payments && invoice.payments.length > 0 
    ? invoice.payments.reduce((acc, p) => acc + Number(p.amountPaid || 0), 0)
    : Number(invoice.paidAmount || 0);
  const remainingTotal = totalA - paidA;


  return (
    <Card className="rounded-2xl border border-primary/25 shadow-sm overflow-hidden bg-soft">
      <div className="p-5 space-y-4">
        <h3 className="font-semibold text-foreground border-b border-border pb-2 cursor-pointer">{t('summaryTitle')}</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between text-muted-ink">
            <span>{t('totalIncurred')}</span>
            <span className="font-medium text-foreground">{formats.money(invoice.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-muted-ink">
            <span>{t('paidLabel')}</span>
            <span className="font-medium text-done">{formats.money(paidA)}</span>
          </div>
          {/* Visual Progress Bar */}
          <div className="h-2 w-full bg-fill-strong rounded-full overflow-hidden cursor-pointer" title={`${Math.min(100, totalA > 0 ? (paidA / totalA) * 100 : 0).toFixed(0)}% paid`}>
            <div 
              className={`h-full ${remainingTotal <= 0 ? 'bg-done' : 'bg-primary'}`}
              style={{ width: `${Math.min(100, totalA > 0 ? (paidA / totalA) * 100 : 0)}%` }}
            />
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-primary/25 text-base">
            <span className="font-bold text-muted-ink">{t('debtLabel')}</span>
            <span className={`font-bold ${remainingTotal > 0 ? 'text-destructive' : 'text-done'}`}>
              {formats.money(remainingTotal > 0 ? remainingTotal : 0)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
