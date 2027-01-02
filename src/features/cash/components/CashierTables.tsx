'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Person } from '@/components/clinic/Person';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { EmptyState } from '@/components/core/EmptyState';
import { JobProblem, RetryButton } from '@/features/connections/components/JobState';
import { visitStep } from '@/features/visits/utils/visit-step';
import { useFormat } from '@/hooks/useFormat';
import type { BoardVisit } from '@/types';
import type { CashShift, DayReceipt, TaxInvoice } from '../api/cash';
import type { VisitBill } from '../utils/unbilled';
import { signedReceiptAmount } from './CashierSummaryPanel';

export type CashierTab = 'due' | 'paid' | 'invoices' | 'shifts';

export interface CashierTableActions {
  isBusy: boolean;
  onPay: (visitId: string) => void;
  onPrintReceipt: (receiptId: string) => void;
  onMakeInvoice: (name: string, receiptIds: string[]) => void;
  onAdjustInvoice: (refund: DayReceipt, invoice: TaxInvoice) => void;
  onViewShift: (shift: CashShift) => void;
}

interface CashierTabTableProps extends CashierTableActions {
  tab: CashierTab;
  due: BoardVisit[];
  receipts: DayReceipt[];
  bills: VisitBill[];
  shifts: CashShift[];
}

export function CashierTabTable({
  tab,
  due,
  receipts,
  bills,
  shifts,
  isBusy,
  onPay,
  onPrintReceipt,
  onMakeInvoice,
  onAdjustInvoice,
  onViewShift,
}: CashierTabTableProps) {
  const t = useTranslations('cashier');
  const tCare = useTranslations('care');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();

  const dueColumns: Column<BoardVisit>[] = [
    {
      key: 'number',
      header: tCare('columns.number'),
      className: 'font-semibold',
      cell: ({ code }) => code.split('-').at(-1),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: (visit) => (
        <Person patient={visit.patientProfile} withBirth={false}>
          {visit.status === 'LEFT_EARLY' && <Badge variant="warn">{t('gone')}</Badge>}
          {visit.discountRequests?.map(({ id, percent }) => (
            <Badge key={id} variant="warn">
              {t('waitingDiscount', { percent })}
            </Badge>
          ))}
        </Person>
      ),
    },
    {
      key: 'status',
      header: tCare('columns.status'),
      cell: (visit) => <StatusBadge kind="visit" status={visitStep(visit)} />,
    },
    {
      key: 'amount',
      header: tCare('columns.amount'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: ({ dueAmount = 0 }) => format.money(dueAmount),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: ({ id }) => (
        <Button size="sm" disabled={isBusy} onClick={() => onPay(id)}>
          {t('pay')}
        </Button>
      ),
    },
  ];

  const receiptColumns: Column<DayReceipt>[] = [
    {
      key: 'number',
      header: t('receipt.number'),
      cell: ({ number, kind, method, createdAt }) => (
        <>
          <span className="font-semibold">{number}</span>
          <span className="block text-sm text-muted-foreground">
            {t(`receipt.kind.${kind}`)},{' '}
            {t('receipt.by', { method: tMethod(method), time: format.time(createdAt) })}
          </span>
        </>
      ),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      cell: ({ visit, lines }) => (
        <>
          <span className="font-semibold">{visit.patientProfile.fullName}</span>
          <span className="block text-sm text-muted-foreground">
            {lines.map(({ name }) => name).join(', ')}
          </span>
        </>
      ),
    },
    {
      key: 'printed',
      header: tCare('columns.status'),
      cell: ({ printCount }) =>
        !printCount && <Badge variant="warn">{t('receipt.notPrinted')}</Badge>,
    },
    {
      key: 'amount',
      header: tCare('columns.amount'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: (receipt) => format.money(signedReceiptAmount(receipt)),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: ({ id, printCount }) => (
        <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => onPrintReceipt(id)}>
          {t(printCount ? 'receipt.reprint' : 'receipt.print')}
        </Button>
      ),
    },
  ];

  const billColumns: Column<VisitBill>[] = [
    {
      key: 'patient',
      header: tCare('columns.patient'),
      cell: ({ visit, toAdjust }) => (
        <>
          <span className="font-semibold">{visit.patientProfile.fullName}</span>
          <span className="block text-sm text-muted-foreground">{visit.code}</span>
          {toAdjust.length > 0 && <Badge variant="warn">{t('invoice.needsAdjust')}</Badge>}
        </>
      ),
    },
    {
      key: 'invoice',
      header: t('invoice.number'),
      cell: ({ invoices: made }) =>
        made.length ? (
          made.map(({ id, number, kind }) => (
            <span key={id} className="block">
              {number}
              <span className="ml-1.5 text-sm text-muted-foreground">
                {t(`invoice.kind.${kind}`)}
              </span>
            </span>
          ))
        ) : (
          <span className="text-muted-foreground">{t('invoice.notMade')}</span>
        ),
    },
    {
      key: 'amount',
      header: tCare('columns.amount'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: ({ openAmount: open, invoices: made }) =>
        format.money(open || made.reduce((sum, { amount }) => sum + Number(amount), 0)),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: ({ visit, open, toAdjust }) => {
        if (toAdjust.length) {
          return (
            <Button
              size="sm"
              onClick={() => onAdjustInvoice(toAdjust[0].refund, toAdjust[0].invoice)}
            >
              {t('invoice.adjust')}
            </Button>
          );
        }
        return (
          open.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                onMakeInvoice(
                  visit.patientProfile.fullName,
                  open.map(({ id }) => id),
                )
              }
            >
              {t('invoice.make')}
            </Button>
          )
        );
      },
    },
  ];

  const shiftColumns: Column<CashShift>[] = [
    {
      key: 'shift',
      header: t('shift.cashier'),
      cell: ({ cashier, number, openedAt, closedAt }) => (
        <>
          <span className="font-semibold">{cashier}</span>
          <span className="block text-sm text-muted-foreground">
            {number}, {format.dateTime(openedAt)}
            {closedAt && ` - ${format.time(closedAt)}`}
          </span>
        </>
      ),
    },
    {
      key: 'cash',
      header: tMethod('CASH'),
      align: 'right',
      cell: ({ countedCash }) => countedCash !== null && format.money(countedCash),
    },
    {
      key: 'status',
      header: tCare('columns.status'),
      cell: ({ status }) => <StatusBadge kind="shift" status={status} />,
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (shift) =>
        shift.status !== 'OPEN' && (
          <Button size="sm" variant="secondary" onClick={() => onViewShift(shift)}>
            {t('shift.view')}
          </Button>
        ),
    },
  ];

  const none = <EmptyState title={t(`none.${tab}`)} />;
  switch (tab) {
    case 'due':
      return due.length ? (
        <ListTable label={t('tabs.due')} columns={dueColumns} rows={due} />
      ) : (
        none
      );
    case 'paid':
      return receipts.length ? (
        <ListTable label={t('tabs.paid')} columns={receiptColumns} rows={receipts} />
      ) : (
        none
      );
    case 'invoices':
      return bills.length ? (
        <ListTable label={t('tabs.invoices')} columns={billColumns} rows={bills} />
      ) : (
        none
      );
    default:
      return shifts.length ? (
        <ListTable label={t('tabs.shifts')} columns={shiftColumns} rows={shifts} />
      ) : (
        none
      );
  }
}

interface IssuedInvoicesTableProps {
  invoices: TaxInvoice[];
  isBusy: boolean;
  onPrint: (invoiceId: string) => void;
  onDownloadXml: (invoice: TaxInvoice) => void;
  onReplace: (invoice: TaxInvoice) => void;
  onReload: () => void;
}

export function IssuedInvoicesTable({
  invoices,
  isBusy,
  onPrint,
  onDownloadXml,
  onReplace,
  onReload,
}: IssuedInvoicesTableProps) {
  const t = useTranslations('cashier');
  const tCare = useTranslations('care');
  const format = useFormat();

  const columns: Column<TaxInvoice>[] = [
    {
      key: 'number',
      header: t('invoice.number'),
      cell: ({ number, kind, original, reason }) => (
        <>
          <span className="font-semibold whitespace-nowrap">{number}</span>
          <span className="block text-sm text-muted-foreground">
            {[
              t(`invoice.kind.${kind}`),
              original && t('invoice.of', { number: original.number }),
              reason,
            ]
              .filter(Boolean)
              .join('. ')}
          </span>
        </>
      ),
    },
    { key: 'buyer', header: t('invoice.buyer'), cell: ({ buyerName }) => buyerName },
    {
      key: 'status',
      header: tCare('columns.status'),
      cell: ({ status, officialNumber, job }) => (
        <>
          {/* Refused by the provider is worse than not sent yet */}
          {job?.status === 'REFUSED' ? (
            <StatusBadge kind="job" status="REFUSED" />
          ) : (
            <StatusBadge kind="taxInvoice" status={status} />
          )}
          {officialNumber && (
            <span className="block text-sm text-muted-foreground">{officialNumber}</span>
          )}
          {job && <JobProblem job={job} />}
        </>
      ),
    },
    {
      key: 'amount',
      header: tCare('columns.amount'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: ({ amount }) => format.money(amount),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (invoice) => (
        <div className="flex flex-wrap justify-end gap-2">
          {invoice.job && (
            <RetryButton job={invoice.job} label={invoice.number} onDone={onReload} />
          )}
          <Button
            size="sm"
            variant="secondary"
            disabled={isBusy}
            aria-label={t('invoice.printLabel', { number: invoice.number })}
            onClick={() => onPrint(invoice.id)}
          >
            {t('invoice.print')}
          </Button>
          {invoice.officialNumber && (
            <Button
              size="sm"
              variant="secondary"
              disabled={isBusy}
              aria-label={t('invoice.xmlLabel', { number: invoice.number })}
              onClick={() => onDownloadXml(invoice)}
            >
              XML
            </Button>
          )}
          {invoice.kind === 'SINGLE' && invoice.status !== 'REPLACED' && (
            <Button size="sm" variant="secondary" onClick={() => onReplace(invoice)}>
              {t('invoice.replace')}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return <ListTable label={t('invoice.seen')} columns={columns} rows={invoices} />;
}
