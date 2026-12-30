import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { Receipt, StaffMember } from '@/types';

/** Dong notes, the biggest first. */
export const NOTES = [500_000, 200_000, 100_000, 50_000, 20_000, 10_000, 5_000, 2_000, 1_000] as const;

export interface ShiftTotals {
  cash: number;
  transfer: number;
  card: number;
  payments: number;
  refunds: number;
}

export interface CashShift {
  id: string;
  number: string;
  cashierId: string;
  status: 'OPEN' | 'CLOSED' | 'HANDED_OVER';
  openedAt: string;
  openingCash: number;
  expectedOpening: number;
  openingNote: string | null;
  closedAt: string | null;
  denominations: Record<string, number> | null;
  countedCash: number | null;
  expectedCash: number | null;
  countedTransfer: number | null;
  expectedTransfer: number | null;
  countedCard: number | null;
  expectedCard: number | null;
  differenceReason: string | null;
  leftInDrawer: number | null;
  receiverId: string | null;
  receivedAt: string | null;
  cashier?: string | null;
  receiver?: string | null;
}

export type CurrentShift =
  | { shift: null; expectedOpening: number }
  | { shift: CashShift; totals: ShiftTotals; expectedCash: number; expectedOpening: number };

export interface CloseShiftInput {
  denominations: Record<string, number>;
  countedTransfer: number;
  countedCard: number;
  differenceReason?: string;
  leftInDrawer: number;
  receiverId: string;
}

export interface DayReceipt extends Omit<Receipt, 'lines'> {
  visit: { id: string; code: string; patientProfile: { fullName: string; patientCode: string } };
  printCount: number;
  lines: (Receipt['lines'][number] & { taxLine: { invoiceId: string } | null })[];
}

export interface TaxInvoice {
  id: string;
  number: string;
  kind: 'SINGLE' | 'DAILY' | 'ADJUSTMENT' | 'REPLACEMENT';
  status: 'WAITING' | 'SENT' | 'REPLACED';
  day: string;
  visitId: string | null;
  buyerName: string | null;
  buyerTaxCode: string | null;
  buyerAddress: string | null;
  buyerEmail: string | null;
  amount: number;
  reason: string | null;
  original: { number: string } | null;
  corrections: { id: string; number: string; kind: TaxInvoice['kind'] }[];
  createdAt: string;
  createdBy: string | null;
}

export interface Buyer {
  buyerName?: string;
  buyerTaxCode?: string;
  buyerAddress?: string;
  buyerEmail?: string;
}

export const cashApi = {
  current: () => dataOf<CurrentShift>(apiClient.get('cash-shifts/current')),
  receivers: () => dataOf<StaffMember[]>(apiClient.get('cash-shifts/receivers')),
  receipts: (day?: string) =>
    dataOf<DayReceipt[]>(apiClient.get('cash-shifts/receipts', { params: { day } })),
  shifts: () => dataOf<CashShift[]>(apiClient.get('cash-shifts')),
  shift: (id: string) =>
    dataOf<CashShift & { totals: ShiftTotals }>(apiClient.get(`cash-shifts/${id}`)),
  open: (input: { openingCash: number; note?: string }) =>
    dataOf<CurrentShift>(apiClient.post('cash-shifts', input)),
  close: (input: CloseShiftInput) =>
    dataOf<CashShift>(apiClient.post('cash-shifts/current/close', input)),
  receive: (id: string) => dataOf<unknown>(apiClient.post(`cash-shifts/${id}/receive`)),

  invoices: (day?: string) =>
    dataOf<TaxInvoice[]>(apiClient.get('tax-invoices', { params: { day } })),
  invoiceForOne: (input: Buyer & { receiptIds: string[] }) =>
    dataOf<TaxInvoice>(apiClient.post('tax-invoices/single', input)),
  invoiceForDay: (day: string) => dataOf<TaxInvoice>(apiClient.post('tax-invoices/daily', { day })),
  replaceInvoice: (id: string, input: Buyer & { reason: string }) =>
    dataOf<TaxInvoice>(apiClient.post(`tax-invoices/${id}/replace`, input)),
  adjustInvoice: (id: string, input: { refundId: string; reason: string }) =>
    dataOf<TaxInvoice>(apiClient.post(`tax-invoices/${id}/adjust`, input)),
};
