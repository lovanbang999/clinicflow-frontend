import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';

export type BatchState = 'OK' | 'SOON' | 'EXPIRED' | 'HELD';

export interface Batch {
  id: string;
  medicineId: string;
  lot: string;
  expiry: string | null;
  quantity: number;
  supplierBill: string | null;
  receivedAt: string;
  heldAt: string | null;
  holdReason: string | null;
  holdDocument: string | null;
  state: BatchState;
}

export interface StockedMedicine {
  id: string;
  code: string;
  genericName: string;
  brandName: string | null;
  concentration: string | null;
  defaultUnit: string;
  batches: Batch[];
  /** What may be handed out: not expired, not recalled. */
  usable: number;
  isLow: boolean;
}

export interface BatchDetail {
  batch: Batch & { medicine: { genericName: string } };
  recipients: {
    visitId: string;
    date: string;
    patientId: string;
    patientName: string;
    code: string;
    callNumber: string | null;
    quantity: number;
    calls: { id: string; reached: boolean; note: string | null; createdAt: string; by: string | null }[];
  }[];
  movements: {
    id: string;
    kind: 'OPENING' | 'RECEIVED' | 'DISPENSED' | 'COUNTED' | 'WRITTEN_OFF';
    quantity: number;
    reason: string | null;
    createdAt: string;
    by: string | null;
  }[];
}

const batch = (id: string) => `stock/batches/${id}`;

export const stockApi = {
  list: () => dataOf<StockedMedicine[]>(apiClient.get('stock')),
  receive: (input: {
    medicineId: string;
    lot: string;
    expiry: string;
    quantity: number;
    supplierBill: string;
  }) => dataOf<unknown>(apiClient.post('stock/batches', input)),
  batch: (id: string) => dataOf<BatchDetail>(apiClient.get(batch(id))),
  count: (id: string, input: { counted: number; reason?: string }) =>
    dataOf<unknown>(apiClient.post(`${batch(id)}/count`, input)),
  writeOff: (id: string) => dataOf<unknown>(apiClient.post(`${batch(id)}/write-off`)),
  hold: (id: string, input: { reason: string; document: string }) =>
    dataOf<unknown>(apiClient.post(`${batch(id)}/hold`, input)),
  release: (id: string) => dataOf<unknown>(apiClient.post(`${batch(id)}/release`)),
  recordCall: (id: string, input: { patientProfileId: string; reached: boolean; note?: string }) =>
    dataOf<unknown>(apiClient.post(`${batch(id)}/calls`, input)),
};
