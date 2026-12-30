import type { DayReceipt, TaxInvoice } from '../api/cash';

export interface VisitBill {
  /** The visit. */
  id: string;
  visit: DayReceipt['visit'];
  invoices: TaxInvoice[];
  /** Payments with something that is not on an invoice yet. */
  open: DayReceipt[];
  openAmount: number;
  /** Money that went back after the invoice was made. */
  toAdjust: { refund: DayReceipt; invoice: TaxInvoice }[];
}

const openLines = ({ lines }: DayReceipt) => lines.filter(({ taxLine }) => !taxLine);

/** The receipts of a day by visit, with what each still needs. */
export function billsOf(receipts: readonly DayReceipt[], invoices: readonly TaxInvoice[]): VisitBill[] {
  const byId = new Map(invoices.map((invoice) => [invoice.id, invoice]));
  const visits = new Map(receipts.map(({ visit }) => [visit.id, visit]));

  return [...visits.values()].map((visit) => {
    const own = receipts.filter((receipt) => receipt.visit.id === visit.id);
    const payments = own.filter(({ kind }) => kind === 'PAYMENT');
    const refunds = own.filter(({ kind }) => kind === 'REFUND');
    const refunded = new Set(refunds.flatMap(({ lines }) => lines.map(({ chargeId }) => chargeId)));
    const invoiceOf = (chargeId: string) =>
      payments.flatMap(({ lines }) => lines).find((line) => line.chargeId === chargeId && line.taxLine)?.taxLine?.invoiceId;

    const open = payments.filter((receipt) => openLines(receipt).some(({ chargeId }) => !refunded.has(chargeId)));
    return {
      id: visit.id,
      visit,
      open,
      openAmount: open
        .flatMap(openLines)
        .filter(({ chargeId }) => !refunded.has(chargeId))
        .reduce((sum, { amount }) => sum + Number(amount), 0),
      invoices: [
        ...new Set(own.flatMap(({ lines }) => lines.map(({ taxLine }) => taxLine?.invoiceId))),
      ].flatMap((id) => (id ? (byId.get(id) ?? []) : [])),
      toAdjust: refunds.flatMap((refund) => {
        const line = openLines(refund).find(({ chargeId }) => invoiceOf(chargeId));
        const invoice = line && byId.get(invoiceOf(line.chargeId) ?? '');
        return invoice ? [{ refund, invoice }] : [];
      }),
    };
  });
}
