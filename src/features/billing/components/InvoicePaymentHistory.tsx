'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MoneyIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { Invoice, PaymentMethod } from '@/features/billing/api/billing';
import { useFormat } from '@/hooks/useFormat';

export function InvoicePaymentHistory({ invoice }: { invoice: Invoice }) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.detail');
  const tModal = useTranslations('receptionistBilling.paymentModal');

  const getPaymentMethodLabel = (method: PaymentMethod) => {
    return tModal(`methods.${method}`);
  };


  return (
    <Card className="rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-border bg-surface/50 flex items-center gap-2">
        <MoneyIcon size={20} className="text-muted-foreground" />
        <h2 className="font-semibold text-foreground">{t('paymentHistoryTitle')}</h2>
      </div>
      <div className="p-0 overflow-x-auto">
        {invoice.payments.length === 0 ? (
          <div className="px-6 py-8 text-center text-muted-foreground text-sm">
            {t('emptyPayments')}
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-surface border-b border-border">
              <tr>
                <th className="px-6 py-3 font-semibold">{t('paymentTable.time')}</th>
                <th className="px-6 py-3 font-semibold">{t('paymentTable.method')}</th>
                <th className="px-6 py-3 font-semibold text-right">{t('paymentTable.amount')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border cursor-pointer">
              {invoice.payments?.map((payment) => (
                <tr key={payment.id} className="hover:bg-surface/50">
                  <td className="px-6 py-3 text-muted-ink">
                    {formats.dateTime(payment.createdAt)}
                  </td>
                  <td className="px-6 py-3">
                    <Badge variant="outline" className="text-muted-ink border-input">
                      {getPaymentMethodLabel(payment.paymentMethod)}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-right font-medium text-done">
                    +{formats.money(payment.amountPaid)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}
