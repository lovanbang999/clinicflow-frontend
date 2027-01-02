'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { boardsApi } from '@/features/visits/api/boards';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { downloadBlob } from '@/lib/utils/download';
import { printHtml } from '@/lib/utils/print-html';
import type { FlowConfig, VisitDetail } from '@/types';
import { cashApi, type CashShift, type DayReceipt, type TaxInvoice } from '../api/cash';
import { CashierSummaryPanel } from '../components/CashierSummaryPanel';
import { CashierTabTable, IssuedInvoicesTable, type CashierTab } from '../components/CashierTables';
import { AdjustDialog, BuyerDialog, DailyDialog } from '../components/InvoiceDialogs';
import { PayDialog, printReceipt } from '../components/PayDialog';
import { QrProblems } from '../components/QrProblems';
import { RefundDialog } from '../components/RefundDialog';
import { CloseShiftDialog, OpenShiftDialog, ShiftSlip } from '../components/ShiftDialogs';
import { billsOf } from '../utils/unbilled';

type Dialog =
  | { kind: 'pay' | 'refund'; visit: VisitDetail; config: FlowConfig }
  | { kind: 'open' | 'close' | 'daily' }
  | { kind: 'slip'; shift: CashShift }
  | { kind: 'invoice'; name: string; receiptIds?: string[]; replaces?: TaxInvoice }
  | { kind: 'adjust'; refund: DayReceipt; invoice: TaxInvoice };

function CashierPage({ asked }: { asked: string | null }) {
  const t = useTranslations('cashier');
  const format = useFormat();
  const user = useAuthStore((state) => state.user);
  const { run, isBusy } = useAction();
  const [tab, setTab] = useState<CashierTab>('due');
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
    return {
      visits,
      current,
      receipts,
      invoices,
      shifts,
      qrProblems,
      hasQr: qrOptions.isConnected,
    };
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
            <Button
              size="sm"
              variant="secondary"
              disabled={isBusy}
              onClick={() => openVisit('refund', visit.id)}
            >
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
            ...(maySeeShifts
              ? [{ value: 'shifts' as const, label: t('tabs.shifts'), count: shifts.length }]
              : []),
          ]}
        >
          {tab === 'invoices' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">
                {openBills.length
                  ? t('invoice.left', { count: openBills.length })
                  : t('invoice.allDone')}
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
              {() => (
                <CashierTabTable
                  tab={tab}
                  due={due}
                  receipts={receipts}
                  bills={bills}
                  shifts={shifts}
                  isBusy={isBusy}
                  onPay={(id) => openVisit('pay', id)}
                  onPrintReceipt={print}
                  onMakeInvoice={(name, receiptIds) =>
                    setDialog({ kind: 'invoice', name, receiptIds })
                  }
                  onAdjustInvoice={(refund, invoice) =>
                    setDialog({ kind: 'adjust', refund, invoice })
                  }
                  onViewShift={(shift) => setDialog({ kind: 'slip', shift })}
                />
              )}
            </DataState>
          </Panel>
          {tab === 'invoices' && invoices.length > 0 && (
            <Panel isFlush title={t('invoice.seen')}>
              <IssuedInvoicesTable
                invoices={invoices}
                isBusy={isBusy}
                onPrint={(id) => run(() => cashApi.invoiceHtml(id), { then: printHtml })}
                onDownloadXml={(invoice) =>
                  run(() => cashApi.invoiceFile(invoice.id), {
                    then: (file) => downloadBlob(file, `${invoice.number}.xml`),
                  })
                }
                onReplace={(invoice) =>
                  setDialog({ kind: 'invoice', name: invoice.buyerName ?? '', replaces: invoice })
                }
                onReload={reload}
              />
              {invoices.some(({ isSimulated }) => isSimulated) && (
                <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
                  {t('invoice.simulated')}
                </p>
              )}
            </Panel>
          )}
        </CountTabs>

        <CashierSummaryPanel
          receipts={receipts}
          due={due}
          current={current}
          onOpenShift={() => setDialog({ kind: 'open' })}
          onCloseShift={() => setDialog({ kind: 'close' })}
        />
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
                ? {
                    kind: 'invoice',
                    name: dialog.visit.patientProfile.fullName,
                    receiptIds: [receiptId],
                  }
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
        <AdjustDialog
          refund={dialog.refund}
          invoice={dialog.invoice}
          onClose={closeDialog}
          onDone={reload}
        />
      )}
    </StaffPage>
  );
}

export default askedPage('visit', CashierPage);
