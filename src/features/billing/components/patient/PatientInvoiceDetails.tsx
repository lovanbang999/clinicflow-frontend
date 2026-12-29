'use client';

import { useTranslations } from 'next-intl';
import { InvoiceStatus, type PaymentMethod, type Invoice } from '@/features/billing/api/billing';
import { CreditCardIcon, PrinterIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface PatientInvoiceDetailsProps {
  inv: Invoice;
  onPrint: (inv: Invoice) => void;
}

export function PatientInvoiceDetails({ inv, onPrint }: PatientInvoiceDetailsProps) {
  const doctorName = useDoctorName();
  const formats = useFormat();
  const t = useTranslations('patientOverview');
  const clinic = useClinicProfile();

  const paidAmount = inv.status === InvoiceStatus.PAID
    ? Number(inv.patientCoPayment || 0)
    : (inv.payments && inv.payments.length > 0
        ? inv.payments.reduce((sum, p) => sum + Number(p.amountPaid || 0), 0)
        : 0);

  return (
    <Card className="bg-surface/70 border-border rounded-2xl p-5 md:p-7 shadow-none space-y-6 animate-in fade-in-50 duration-200 py-5">
      {/* Receipt Clinic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-4 border-b border-border">
        <div className="space-y-1">
          <h4 className="font-bold text-foreground tracking-tight">
            {clinic.name || t('receipt.clinicName')}
          </h4>
          <p className="text-xs text-muted-foreground">
            {clinic.address || t('receipt.clinicAddress')}
          </p>
          <p className="text-xs text-muted-foreground">
            {clinic.phone ? `Hotline: ${clinic.phone}` : t('receipt.clinicPhone')}
          </p>
        </div>
        <div className="text-left md:text-right space-y-1 md:self-end">
          <p className="text-xs font-medium text-muted-foreground leading-none">
            {t('invoiceNumber')}
          </p>
          <p className="text-sm font-bold text-foreground tabular-nums">
            #{inv.invoiceNumber}
          </p>
        </div>
      </div>

      {/* Receipt Meta Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-2">
          <div className="flex justify-between items-center py-1 border-b border-border">
            <span className="text-muted-foreground font-medium">{t('receipt.patientName')}</span>
            <span className="font-bold text-foreground">
              {inv.booking?.patientProfile?.fullName || '-'}
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-border">
            <span className="text-muted-foreground font-medium">{t('receipt.patientCode')}</span>
            <span className="font-bold text-foreground tabular-nums">
              {inv.booking?.patientProfile?.patientCode || '-'}
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center py-1 border-b border-border">
            <span className="text-muted-foreground font-medium">{t('receipt.doctor')}</span>
            <span className="font-bold text-foreground">
              {doctorName(inv.booking?.doctor?.fullName) || t('unknownDoctor')}
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-border">
            <span className="text-muted-foreground font-medium">{t('date')}</span>
            <span className="font-bold text-foreground">
              {formats.dateTime(inv.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Invoice Item Table (Desktop view) */}
      <div className="hidden sm:block bg-card rounded-xl border border-border overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface/80">
            <tr className="border-0">
              <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs h-9">
                {t('receipt.itemName')}
              </th>
              <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs h-9 text-right">
                {t('receipt.price')}
              </th>
              <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs h-9 text-center">
                {t('receipt.qty')}
              </th>
              <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs h-9 text-right">
                {t('receipt.amount')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {inv.items.map((item) => (
              <tr key={item.id} className="hover:bg-surface/20">
                <td className="px-4 py-3 font-semibold text-foreground">
                  {item.itemName}
                </td>
                <td className="px-4 py-3 text-right font-medium text-muted-ink tabular-nums">
                  {formats.money(item.unitPrice)}
                </td>
                <td className="px-4 py-3 text-center font-medium text-muted-ink tabular-nums">
                  {item.quantity}
                </td>
                <td className="px-4 py-3 text-right font-bold text-foreground tabular-nums">
                  {formats.money(item.totalPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Item List (Mobile view) */}
      <div className="sm:hidden space-y-3">
        {inv.items.map((item) => (
          <div
            key={item.id}
            className="bg-card rounded-xl border border-border p-3.5 space-y-2.5 shadow-2xs"
          >
            <div className="font-bold text-foreground text-xs leading-relaxed">
              {item.itemName}
            </div>
            <div className="flex justify-between items-center text-xs pt-2 border-t border-border">
              <div className="text-muted-foreground font-medium tabular-nums">
                {formats.money(item.unitPrice)} <span className="text-xs text-muted-foreground">×</span> {item.quantity}
              </div>
              <div className="font-bold text-foreground tabular-nums text-xs">
                {formats.money(item.totalPrice)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cost breakdown & actions */}
      <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-end gap-6 pt-4 border-t border-border">
        <div>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onPrint(inv);
            }}
            size="sm"
            className="w-full sm:w-auto font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all shadow-sm active:scale-[0.98] h-10 px-4 flex items-center justify-center gap-2"
          >
            <PrinterIcon size={14} />
            {t('receipt.print')}
          </Button>
        </div>

        <div className="w-full sm:w-72 space-y-2 text-xs">
          <div className="flex justify-between items-center py-0.5">
            <span className="text-muted-foreground font-medium">{t('receipt.subtotal')}</span>
            <span className="font-bold text-foreground tabular-nums">
              {formats.money(inv.subtotal)}
            </span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-muted-foreground font-medium">{t('receipt.insuranceCovered')}</span>
            <span className="font-bold text-foreground tabular-nums">
              {formats.money(inv.insuranceAmount)}
            </span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-muted-foreground font-medium">{t('receipt.coPayment')}</span>
            <span className="font-bold text-foreground tabular-nums">
              {formats.money(inv.patientCoPayment)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border text-foreground font-bold text-sm">
            <span>{t('receipt.paidAmount')}</span>
            <span className="tabular-nums text-primary font-bold text-base">
              {formats.money(paidAmount)}
            </span>
          </div>

          {inv.status === InvoiceStatus.PAID && inv.payments?.[0] && (
            <div className="pt-2 flex flex-col items-end text-right text-xs text-muted-foreground gap-0.5">
              <div className="flex items-center gap-1 font-semibold">
                <CreditCardIcon size={10} />
                <span>
                  {t('receipt.paymentMethod')}: {t(`receipt.${inv.payments[0].paymentMethod.toLowerCase() as Lowercase<PaymentMethod>}`)}
                </span>
              </div>
              {inv.payments[0].transactionId && (
                <div className="font-mono text-xs opacity-80">
                  {t('receipt.transactionId')}: {inv.payments[0].transactionId}
                </div>
              )}
              {inv.paidAt && (
                <div>
                  {t('receipt.paymentDate')}: {formats.dateTime(inv.paidAt)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
