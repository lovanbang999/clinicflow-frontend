import { useTranslations } from 'next-intl';
import { Invoice, InvoiceType, InvoiceStatus } from '@/features/billing/api/billing';
import { Button } from '@/components/ui/button';
import { InvoiceStatusBadge } from '@/features/billing/components/InvoiceStatusBadge';
import {
  StethoscopeIcon,
  TestTubeIcon,
  PillIcon,
  EyeIcon,
  CheckCircleIcon,
  PrinterIcon,
  TicketIcon,
  ArrowUDownLeftIcon,
} from '@phosphor-icons/react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useFormat } from '@/hooks/useFormat';

export function InvoiceCard({
  invoice,
  onPay,
  onView,
  onPrintInvoice,
  onPrintTicket,
  onDelete,
}: {
  invoice: Invoice;
  onPay: (invoice: Invoice) => void;
  onView: (invoice: Invoice) => void;
  onPrintInvoice: (invoice: Invoice) => void;
  onPrintTicket: (invoice: Invoice) => void;
  onDelete?: (invoice: Invoice) => void;
}) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.bookingInvoices');

  const INVOICE_TYPE_CONFIG: Record<
    InvoiceType,
    { label: string; icon: React.ReactNode; color: string }
  > = {
    [InvoiceType.CONSULTATION]: {
      label: t('types.CONSULTATION'),
      icon: <StethoscopeIcon size={16} />,
      color: 'text-primary bg-soft border-primary/25',
    },
    [InvoiceType.SERVICE]: {
      label: t('types.SERVICE'),
      icon: <TestTubeIcon size={16} />,
      color: 'text-lab bg-lab-soft border-lab/25',
    },
    [InvoiceType.PHARMACY]: {
      label: t('types.PHARMACY'),
      icon: <PillIcon size={16} />,
      color: 'text-done bg-done-soft border-done/25',
    },
  };

  const typeConfig = INVOICE_TYPE_CONFIG[invoice.invoiceType];
  const isPaid = invoice.status === InvoiceStatus.PAID;
  const isCancelled = invoice.status === InvoiceStatus.CANCELLED;

  return (
    <div
      className={`rounded-xl border-2 p-5 transition-all ${
        isPaid
          ? 'border-done/25 bg-done-soft'
          : isCancelled
          ? 'border-border bg-surface/50 opacity-60'
          : 'border-border bg-card hover:border-primary/25 hover:shadow-md'
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${typeConfig?.color}`}
          >
            {typeConfig?.icon}
            {typeConfig?.label ?? invoice.invoiceType}
          </span>
          <div>
            <p className="font-bold text-foreground text-sm">{invoice.invoiceNumber}</p>
            <p className="text-xs text-muted-foreground">
              {formats.dateTime(invoice.createdAt)}
            </p>
          </div>
        </div>
        <InvoiceStatusBadge status={invoice.status} />
      </div>

      {/* Items summary */}
      {invoice.items?.length > 0 && (
        <div className="mb-4 space-y-1">
          {invoice.items.slice(0, 3).map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-muted-ink truncate max-w-[70%]">{item.itemName}</span>
              <span className="text-muted-ink font-medium">{formats.money(Number(item.totalPrice))}</span>
            </div>
          ))}
          {invoice.items.length > 3 && (
            <p className="text-xs text-muted-foreground italic">
              {t('otherServices', { count: invoice.items.length - 3 })}
            </p>
          )}
        </div>
      )}

      {/* Total + actions */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground">{t('totalAmount')}</p>
          <p className="text-lg font-bold text-primary">{formats.money(Number(invoice.totalAmount))}</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onView(invoice)}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-muted text-muted-ink hover:bg-fill-strong cursor-pointer transition-colors"
            title={t('viewDetails')}
          >
            <EyeIcon size={16} />
          </button>

          {!isPaid && !isCancelled && (
            <Button
              size="sm"
              onClick={() => onPay(invoice)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer h-8 px-3 text-xs"
            >
              {t('pay')}
            </Button>
          )}
          
          {invoice.status === InvoiceStatus.DRAFT && onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-border text-muted-foreground hover:text-destructive hover:border-destructive/25 hover:bg-destructive-soft cursor-pointer h-8 px-3 text-xs gap-1.5"
                >
                  <ArrowUDownLeftIcon size={14} />
                  {t('undo')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('undo')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('confirmUndo')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="cursor-pointer">{t('cancel')}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(invoice)}
                    className="bg-destructive hover:bg-destructive/90 text-card cursor-pointer"
                  >
                    {t('confirm')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {isPaid && (
            <div className="flex items-center gap-2 border-l border-border pl-2">
              <span className="inline-flex items-center gap-1 text-xs text-done font-semibold mr-1">
                <CheckCircleIcon size={16} weight="fill" />
                {t('paid')}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onPrintInvoice(invoice)}
                className="h-8 px-2 text-xs border-input text-muted-ink hover:bg-surface gap-1.5 cursor-pointer"
              >
                <PrinterIcon size={14} />
                {t('printInvoice')}
              </Button>
              {(invoice.invoiceType === InvoiceType.CONSULTATION || invoice.invoiceType === InvoiceType.SERVICE) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onPrintTicket(invoice)}
                  className="h-8 px-2 text-xs border-warn/25 text-warn bg-warn-soft hover:bg-warn-soft gap-1.5 cursor-pointer"
                >
                  <TicketIcon size={14} />
                  {t('printTicket')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
