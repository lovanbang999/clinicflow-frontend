'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/clinic/CountTabs';
import { ListTable, type Column } from '@/components/clinic/ListTable';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Notice } from '@/components/clinic/Notice';
import { Person } from '@/components/clinic/Person';
import { Panel, StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataState } from '@/components/ui/data-state';
import { EmptyState } from '@/components/ui/empty-state';
import { JobProblem, RetryButton } from '@/features/connections/components/JobState';
import { boardsApi } from '@/features/visits/api/boards';
import { visitsApi } from '@/features/visits/api/visits';
import { visitStep } from '@/features/visits/utils/visit-step';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { downloadBlob } from '@/lib/utils/download';
import { printHtml } from '@/lib/utils/print-html';
import type { BoardVisit, FlowConfig, PayMethod, VisitDetail } from '@/types';
import { cashApi, type CashShift, type DayReceipt, type TaxInvoice } from '../api/cash';
import { AdjustDialog, BuyerDialog, DailyDialog } from '../components/InvoiceDialogs';
import { PayDialog, printReceipt } from '../components/PayDialog';
import { QrProblems } from '../components/QrProblems';
import { RefundDialog } from '../components/RefundDialog';
import { CloseShiftDialog, OpenShiftDialog, ShiftSlip } from '../components/ShiftDialogs';
import { billsOf, type VisitBill } from '../utils/unbilled';

type Tab = 'due' | 'paid' | 'invoices' | 'shifts';

type Dialog =
  | { kind: 'pay' | 'refund'; visit: VisitDetail; config: FlowConfig }
  | { kind: 'open' | 'close' | 'daily' }
  | { kind: 'slip'; shift: CashShift }
  | { kind: 'invoice'; name: string; receiptIds?: string[]; replaces?: TaxInvoice }
  | { kind: 'adjust'; refund: DayReceipt; invoice: TaxInvoice };

const METHODS: PayMethod[] = ['CASH', 'BANK_TRANSFER', 'CARD'];
const signed = ({ kind, amount }: DayReceipt) => (kind === 'REFUND' ? -Number(amount) : Number(amount));
const total = (receipts: readonly DayReceipt[]) => receipts.reduce((sum, receipt) => sum + signed(receipt), 0);

function CashierPage({ asked }: { asked: string | null }) {
  const t = useTranslations('cashier');
  const tCare = useTranslations('care');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  const user = useAuthStore((state) => state.user);
  const { run, isBusy } = useAction();
  const [tab, setTab] = useState<Tab>('due');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const closeDialog = () => setDialog(null);
  const today = getClinicDateString();
  const maySeeShifts = !!user && can(user, 'cash.receive');

  const board = useBoard(async () => {
    const [visits, current, receipts, invoices, shifts, qrProblems, qrOptions] = await Promise.all([
      boardsApi.cashier(),
      cashApi.current(),
      cashApi.receipts(today),
      cashApi.invoices(today),
      maySeeShifts ? cashApi.shifts() : [],
      cashApi.qrProblems(),
      cashApi.qrOptions(),
    ]);
    return { visits, current, receipts, invoices, shifts, qrProblems, hasQr: qrOptions.isConnected };
  }, [today, maySeeShifts]);

  const {
    visits = [],
    receipts = [],
    invoices = [],
    shifts = [],
    qrProblems = [],
    hasQr = false,
    current,
  } = board.data ?? {};
  const due = visits.filter(({ owes }) => owes);
  const refunds = visits.filter(({ getsBack }) => getsBack);
  const bills = billsOf(receipts, invoices);
  const openBills = bills.filter(({ open, toAdjust }) => open.length || toAdjust.length);
  const openAmount = bills.reduce((sum, bill) => sum + bill.openAmount, 0);
  const hasShift = !!current?.shift;
  const reload = () => void board.reload();

  const openVisit = (kind: 'pay' | 'refund', id: string) =>
    run(() => Promise.all([visitsApi.get(id), visitsApi.flowConfig()]), {
      then: ([visit, config]) => setDialog({ kind, visit, config }),
    });

  // Another page sent the cashier here for one person
  const hasOpened = useRef(false);
  useEffect(() => {
    if (!asked || hasOpened.current || !board.data) return;
    hasOpened.current = true;
    const visit = board.data.visits.find(({ id }) => id === asked);
    if (visit) void openVisit(visit.owes ? 'pay' : 'refund', visit.id);
  });

  const print = (receiptId: string) => run(() => printReceipt(receiptId), { then: reload });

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
        <Button size="sm" disabled={isBusy} onClick={() => openVisit('pay', id)}>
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
            {t(`receipt.kind.${kind}`)}, {t('receipt.by', { method: tMethod(method), time: format.time(createdAt) })}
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
          <span className="block text-sm text-muted-foreground">{lines.map(({ name }) => name).join(', ')}</span>
        </>
      ),
    },
    {
      key: 'printed',
      header: tCare('columns.status'),
      cell: ({ printCount }) => !printCount && <Badge variant="warn">{t('receipt.notPrinted')}</Badge>,
    },
    {
      key: 'amount',
      header: tCare('columns.amount'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: (receipt) => format.money(signed(receipt)),
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: ({ id, printCount }) => (
        <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => print(id)}>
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
              <span className="ml-1.5 text-sm text-muted-foreground">{t(`invoice.kind.${kind}`)}</span>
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
            <Button size="sm" onClick={() => setDialog({ kind: 'adjust', ...toAdjust[0] })}>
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
                setDialog({
                  kind: 'invoice',
                  name: visit.patientProfile.fullName,
                  receiptIds: open.map(({ id }) => id),
                })
              }
            >
              {t('invoice.make')}
            </Button>
          )
        );
      },
    },
  ];

  const invoiceColumns: Column<TaxInvoice>[] = [
    {
      key: 'number',
      header: t('invoice.number'),
      cell: ({ number, kind, original, reason }) => (
        <>
          <span className="font-semibold whitespace-nowrap">{number}</span>
          <span className="block text-sm text-muted-foreground">
            {[t(`invoice.kind.${kind}`), original && t('invoice.of', { number: original.number }), reason]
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
          {officialNumber && <span className="block text-sm text-muted-foreground">{officialNumber}</span>}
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
          {invoice.job && <RetryButton job={invoice.job} label={invoice.number} onDone={reload} />}
          <Button
            size="sm"
            variant="secondary"
            disabled={isBusy}
            aria-label={t('invoice.printLabel', { number: invoice.number })}
            onClick={() => run(() => cashApi.invoiceHtml(invoice.id), { then: printHtml })}
          >
            {t('invoice.print')}
          </Button>
          {invoice.officialNumber && (
            <Button
              size="sm"
              variant="secondary"
              disabled={isBusy}
              aria-label={t('invoice.xmlLabel', { number: invoice.number })}
              onClick={() =>
                run(() => cashApi.invoiceFile(invoice.id), {
                  then: (file) => downloadBlob(file, `${invoice.number}.xml`),
                })
              }
            >
              XML
            </Button>
          )}
          {invoice.kind === 'SINGLE' && invoice.status !== 'REPLACED' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setDialog({ kind: 'invoice', name: invoice.buyerName ?? '', replaces: invoice })}
            >
              {t('invoice.replace')}
            </Button>
          )}
        </div>
      ),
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
          <Button size="sm" variant="secondary" onClick={() => setDialog({ kind: 'slip', shift })}>
            {t('shift.view')}
          </Button>
        ),
    },
  ];

  const table = () => {
    const none = <EmptyState title={t(`none.${tab}`)} />;
    switch (tab) {
      case 'due':
        return due.length ? <ListTable label={t('tabs.due')} columns={dueColumns} rows={due} /> : none;
      case 'paid':
        return receipts.length ? <ListTable label={t('tabs.paid')} columns={receiptColumns} rows={receipts} /> : none;
      case 'invoices':
        return bills.length ? <ListTable label={t('tabs.invoices')} columns={billColumns} rows={bills} /> : none;
      default:
        return shifts.length ? <ListTable label={t('tabs.shifts')} columns={shiftColumns} rows={shifts} /> : none;
    }
  };

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle', { count: due.length })}>
      <QrProblems problems={qrProblems} onDone={reload} />
      {refunds.map((visit) => (
        <Notice
          key={visit.id}
          tone="warn"
          title={t('refundFor', {
            amount: format.money(visit.refundAmount ?? 0),
            name: visit.patientProfile.fullName,
          })}
          action={
            <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => openVisit('refund', visit.id)}>
              {t('refund')}
            </Button>
          }
        >
          {visit.code}. {t('refundWhy')}
        </Notice>
      ))}

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_300px]">
        <CountTabs
          label={t('title')}
          value={tab}
          onValueChange={setTab}
          tabs={[
            { value: 'due', label: t('tabs.due'), count: due.length },
            { value: 'paid', label: t('tabs.paid'), count: receipts.length },
            { value: 'invoices', label: t('tabs.invoices'), count: openBills.length },
            ...(maySeeShifts ? [{ value: 'shifts' as const, label: t('tabs.shifts'), count: shifts.length }] : []),
          ]}
        >
          {tab === 'invoices' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">
                {openBills.length ? t('invoice.left', { count: openBills.length }) : t('invoice.allDone')}
              </p>
              {openAmount > 0 && (
                <Button size="sm" variant="secondary" onClick={() => setDialog({ kind: 'daily' })}>
                  {t('invoice.daily')}
                </Button>
              )}
            </div>
          )}
          <Panel isFlush>
            <DataState {...board} onRetry={board.reload}>
              {table}
            </DataState>
          </Panel>
          {tab === 'invoices' && invoices.length > 0 && (
            <Panel isFlush title={t('invoice.seen')}>
              <ListTable label={t('invoice.seen')} columns={invoiceColumns} rows={invoices} />
              {invoices.some(({ isSimulated }) => isSimulated) && (
                <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
                  {t('invoice.simulated')}
                </p>
              )}
            </Panel>
          )}
        </CountTabs>

        <Panel className="max-xl:row-start-1">
          <p className="text-sm text-muted-foreground">{t('side.today')}</p>
          <p className="text-[28px] font-bold tracking-[-0.03em]">{format.money(total(receipts))}</p>
          <div className="mt-3">
            {METHODS.map((method) => (
              <MoneyRow
                key={method}
                label={tMethod(method)}
                amount={total(receipts.filter((receipt) => receipt.method === method))}
              />
            ))}
            <MoneyRow
              label={t('side.left')}
              amount={due.reduce((sum, { dueAmount = 0 }) => sum + dueAmount, 0)}
              isTotal
            />
          </div>
          <div className="mt-4 grid gap-3 border-t border-border pt-4">
            {current?.shift ? (
              <>
                <div>
                  <p className="font-semibold">{t('side.shift')}</p>
                  <p className="text-sm text-muted-foreground">
                    {t('side.opened', {
                      time: format.time(current.shift.openedAt),
                      amount: format.money(current.shift.openingCash),
                    })}
                  </p>
                </div>
                <MoneyRow label={t('side.inDrawer')} amount={current.expectedCash} className="py-0" />
                <Button variant="secondary" onClick={() => setDialog({ kind: 'close' })}>
                  {t('shift.close')}
                </Button>
              </>
            ) : (
              <>
                <div>
                  <p className="font-semibold">{t('side.noShift')}</p>
                  <p className="text-sm text-muted-foreground">{t('side.noShiftText')}</p>
                </div>
                <Button disabled={!current} onClick={() => setDialog({ kind: 'open' })}>
                  {t('shift.open')}
                </Button>
              </>
            )}
          </div>
        </Panel>
      </div>

      {dialog?.kind === 'pay' && (
        <PayDialog
          visit={dialog.visit}
          config={dialog.config}
          hasShift={hasShift}
          hasQr={hasQr}
          onClose={closeDialog}
          onChange={(visit) => setDialog((now) => (now?.kind === 'pay' ? { ...now, visit } : now))}
          onPaid={(receiptId, wantsInvoice) => {
            setDialog(
              receiptId && wantsInvoice
                ? { kind: 'invoice', name: dialog.visit.patientProfile.fullName, receiptIds: [receiptId] }
                : null,
            );
            if (receiptId) void printReceipt(receiptId).then(reload);
            reload();
          }}
        />
      )}
      {dialog?.kind === 'refund' && (
        <RefundDialog
          visit={dialog.visit}
          hasShift={hasShift}
          onClose={closeDialog}
          onDone={(receiptId) => {
            closeDialog();
            void printReceipt(receiptId).then(reload);
          }}
        />
      )}
      {dialog?.kind === 'open' && current && (
        <OpenShiftDialog expected={current.expectedOpening} onClose={closeDialog} onDone={reload} />
      )}
      {dialog?.kind === 'close' && current?.shift && (
        <CloseShiftDialog
          current={current}
          waiting={due.length}
          onClose={closeDialog}
          onDone={(shift) => {
            setDialog({ kind: 'slip', shift });
            reload();
          }}
        />
      )}
      {dialog?.kind === 'slip' && (
        <ShiftSlip
          shift={dialog.shift}
          mayReceive={dialog.shift.status === 'CLOSED' && dialog.shift.receiverId === user?.id}
          onClose={closeDialog}
          onDone={reload}
        />
      )}
      {dialog?.kind === 'daily' && (
        <DailyDialog day={today} amount={openAmount} onClose={closeDialog} onDone={reload} />
      )}
      {dialog?.kind === 'invoice' && (
        <BuyerDialog
          patientName={dialog.name}
          receiptIds={dialog.receiptIds}
          replaces={dialog.replaces}
          onClose={closeDialog}
          onDone={reload}
        />
      )}
      {dialog?.kind === 'adjust' && (
        <AdjustDialog refund={dialog.refund} invoice={dialog.invoice} onClose={closeDialog} onDone={reload} />
      )}
    </StaffPage>
  );
}

export default askedPage('visit', CashierPage);
