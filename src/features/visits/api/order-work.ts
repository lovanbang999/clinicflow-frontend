import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { UsedMedicine } from '@/types';

export interface ResultInput {
  values?: { code: string; value: number }[];
  resultText?: string;
  specialistNote?: string;
  isAbnormal?: boolean;
  files?: string[];
  critical?: string;
}

export interface ProcedureInput {
  identityChecked: boolean;
  consentBy?: string;
  consentRelation?: string;
  note: string;
  observeMinutes?: number;
  medicines?: UsedMedicine[];
}

const post = (orderId: string, step: string, body: object = {}) =>
  dataOf<unknown>(apiClient.post(`orders/${orderId}/${step}`, body));

/** What the lab and the nurses do with an order. */
export const orderWorkApi = {
  takeSample: (id: string) => dataOf<{ sampleCode: string }>(apiClient.post(`orders/${id}/sample`)),
  start: (id: string) => post(id, 'start'),
  sendOut: (id: string, input: { place: string; carrier?: string; expectedAt?: string }) =>
    post(id, 'send-out', input),
  saveResult: (id: string, input: ResultInput) =>
    dataOf<unknown>(apiClient.put(`orders/${id}/result`, input)),
  approve: (id: string) => post(id, 'approve'),
  redo: (id: string, input: { newSample: boolean; reason: string }) => post(id, 'redo', input),
  called: (id: string, input: { to: string; how: string; readBack: boolean }) =>
    post(id, 'called', input),
  acknowledge: (id: string, input: { action: string; first?: boolean }) =>
    post(id, 'acknowledge', input),
  doProcedure: (id: string, input: ProcedureInput) => post(id, 'procedure', input),
  endObservation: (id: string, input: { reaction?: string; earlyReason?: string }) =>
    post(id, 'observation-end', input),
  explain: (id: string, explanation: string) =>
    dataOf<unknown>(apiClient.put(`orders/${id}/explanation`, { explanation })),
};
