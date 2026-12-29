'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaymentMethod, Invoice } from '@/features/billing/api/billing';
import { SpinnerIcon, MoneyIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
  onPaymentSubmitted: (
    amount: number,
    method: PaymentMethod,
    labOrderId?: string,
  ) => Promise<void>;
}

export function PaymentModal({ isOpen, onClose, invoice, onPaymentSubmitted }: PaymentModalProps) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.paymentModal');
  const tMoney = useTranslations('ui.money');

  const [amount, setAmount] = useState<number | ''>('');
  const [amountGiven, setAmountGiven] = useState<number | ''>('');
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [selectedLabOrderId, setSelectedLabOrderId] = useState<string>('');
  const [isSubmitting, setSubmitting] = useState(false);

  const labItems = invoice.items?.filter(item => item.isLab && item.labOrderId) || [];

  const totalAmount = Number(invoice.totalAmount || 0);
  const paidAmount = Number(invoice.paidAmount || 0);
  const remainingGlobal = totalAmount - paidAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;

    try {
      setSubmitting(true);
      await onPaymentSubmitted(
        Number(amount),
        method,
        selectedLabOrderId || undefined,
      );
      onClose();
    } catch {
      // toast is handled in useBilling or parent
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillRemaining = () => {
    if (selectedLabOrderId) {
      const item = labItems.find(i => i.labOrderId === selectedLabOrderId);
      if (item) setAmount(Number(item.totalPrice));
    } else {
      setAmount(remainingGlobal > 0 ? remainingGlobal : 0);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-6 max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl cursor-default">
            <MoneyIcon size={24} className="text-primary" />
            {t('title')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          {/* Invoice Summary */}
          <div className="bg-surface p-4 rounded-xl border border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('desc')}</span>
              <span className="font-semibold text-foreground">#{invoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('totalAmount')}</span>
              <span className="font-semibold text-foreground">{formats.money(totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('paidAmount')}</span>
              <span className="font-semibold text-done">{formats.money(paidAmount)}</span>
            </div>
            <div className="flex justify-between text-base pt-2 border-t border-border font-bold">
              <span className="text-muted-ink">{t('remaining')}</span>
              <span className="text-destructive">{formats.money(remainingGlobal)}</span>
            </div>
          </div>

          <div className="space-y-3 px-1">
            {/* Lab order selector */}
            {labItems.length > 0 && (
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-ink">{t('applyToLabOrderId')}</label>
                <select
                  className="w-full border border-border rounded-lg p-2.5 text-sm bg-card focus:ring-2 focus:ring-primary/25 outline-none cursor-pointer"
                  value={selectedLabOrderId}
                  onChange={(e) => {
                    setSelectedLabOrderId(e.target.value);
                    if (e.target.value) {
                      const item = labItems.find(i => i.labOrderId === e.target.value);
                      if (item) setAmount(Number(item.totalPrice));
                    }
                  }}
                >
                  <option value="">{t('selectLabService')}</option>
                  {labItems.map(item => (
                    <option key={item.id} value={item.labOrderId}>
                      {item.itemName}: {formats.money(item.totalPrice)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Payment method */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-ink">{t('methodLabel')}</label>
              <select
                className="w-full border border-border rounded-lg p-2.5 text-sm bg-card focus:ring-2 focus:ring-primary/25 outline-none cursor-pointer"
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              >
                <option value={PaymentMethod.CASH}>{t('methods.CASH')}</option>
                <option value={PaymentMethod.CARD}>{t('methods.CARD')}</option>
                <option value={PaymentMethod.BANK_TRANSFER}>{t('methods.BANK_TRANSFER')}</option>
              </select>
            </div>

            {/* Total amount input */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-ink">
                {t('payAmountLabel')}
              </label>
              <div className="relative">
                <Input
                  type="number"
                  required
                  min={1000}
                  step={1000}
                  value={amount}
                  onChange={(e) => {
                    const val = e.target.value === '' ? '' : Number(e.target.value);
                    setAmount(val);
                    if (val && amountGiven && amountGiven < val) {
                       setAmountGiven(val);
                    }
                  }}
                  placeholder="0"
                  className="pl-4 pr-16 h-12 text-lg font-bold"
                />
                <button
                  type="button"
                  onClick={handleFillRemaining}
                  className="absolute right-2 top-1.5 bottom-1.5 px-3 text-xs font-semibold text-primary bg-soft hover:bg-soft rounded-md transition-colors cursor-pointer"
                  title={t('fullPaymentHint')}
                >
                  {t('fullPaymentShortcut')}
                </button>
              </div>
            </div>

            {/* Cash Return Calculation */}
            {method === PaymentMethod.CASH && amount !== '' && (
              <div className="bg-surface border border-border rounded-xl p-4 space-y-3 mt-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-ink">{t('cashGiven')}</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={amountGiven}
                      onChange={(e) => setAmountGiven(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder={amount.toString()}
                      className="h-10 text-base font-bold bg-card"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">{tMoney('unit')}</div>
                  </div>
                </div>

                {amountGiven !== '' && Number(amountGiven) > Number(amount) && (
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-xs font-medium text-muted-foreground">{t('cashChange')}</span>
                    <span className="text-lg font-bold text-done tracking-tight">
                      {formats.money(Number(amountGiven) - Number(amount))}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 pt-4 mt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="cursor-pointer"
            >
              {t('cancelBtn')}
            </Button>
            <Button
              type="submit"
              disabled={!amount || amount <= 0 || isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
            >
              {isSubmitting && <SpinnerIcon className="animate-spin mr-2" />}
              {isSubmitting ? t('processing') : t('submitBtn')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
