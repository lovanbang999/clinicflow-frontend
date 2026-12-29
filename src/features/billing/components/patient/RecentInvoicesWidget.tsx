'use client';

import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { InvoiceStatus } from '@/features/billing/api/billing';
import {
  ReceiptIcon,
  CaretRightIcon,
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyInvoices } from '@/features/billing/hooks/useMyInvoices';
import { Link } from '@/i18n/navigation';
import { Card } from '@/components/ui/card';
import { useFormat } from '@/hooks/useFormat';

export function RecentInvoicesWidget() {
  const formats = useFormat();
  const t = useTranslations('patientOverview');
  const { invoices, isLoading: loading, fetchMyInvoices } = useMyInvoices();

  useEffect(() => {
    void fetchMyInvoices({ limit: 4 });
  }, [fetchMyInvoices]);


  return (
    <Card className="bg-card rounded-3xl border-border shadow-sm overflow-hidden flex flex-col h-full py-0 gap-0">
      <div className="p-6 border-b border-border flex items-center justify-between bg-card sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-done-soft rounded-xl flex items-center justify-center text-done">
            <ReceiptIcon size={20} />
          </div>
          <div>
            <h3 className="font-bold text-foreground leading-none">{t('recentInvoices')}</h3>
            <p className="text-xs font-medium text-muted-foreground mt-1">{t('billingHistory')}</p>
          </div>
        </div>
        <Link 
          href="/patient/invoices" 
          className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 transition-colors"
        >
          {t('viewDetail')}
          <CaretRightIcon />
        </Link>
      </div>

      <div className="flex-1 p-2">
        {loading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-2xl" />
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center gap-3">
             <ReceiptIcon size={32} className="text-muted-foreground" />
             <p className="text-xs font-semibold text-muted-foreground">{t('noInvoices')}</p>
          </div>
        ) : (
          <div className="space-y-1">
            {invoices.map((inv) => (
              <div 
                key={inv.id}
                className="group flex items-center justify-between p-4 rounded-2xl hover:bg-surface transition-all cursor-default"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${inv.status === InvoiceStatus.PAID ? 'bg-done' : 'bg-warn'} shadow-lg shadow-current/20`} />
                  <div>
                    <p className="text-sm font-bold text-foreground">#{inv.invoiceNumber}</p>
                    <p className="text-xs font-semibold text-muted-foreground mt-0.5 capitalize">
                       {inv.invoiceType.toLowerCase()} · {formats.date(inv.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground tabular-nums">
                    {formats.money(inv.totalAmount)}
                  </p>
                  <p className={`text-xs font-bold mt-0.5 ${inv.status === InvoiceStatus.PAID ? 'text-done' : 'text-warn'}`}>
                    {inv.status === InvoiceStatus.PAID ? t('status.paid') : t('status.pending')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
