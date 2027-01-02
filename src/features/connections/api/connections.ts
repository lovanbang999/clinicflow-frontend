import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';

export type ConnectionName = 'PRESCRIPTION' | 'SIGNATURE' | 'INVOICE' | 'PAYMENT' | 'MESSAGE';
export type ConnectionMode = 'NONE' | 'SIMULATED' | 'REAL';
export type JobKind =
  | 'SIGN_RECORD'
  | 'SIGN_PRESCRIPTION'
  | 'SIGN_ADDENDUM'
  | 'SEND_PRESCRIPTION'
  | 'SEND_INVOICE'
  | 'SEND_MESSAGE';

/** Something that has to reach another system. */
export interface ConnectionJob {
  id: string;
  kind: JobKind;
  refId: string;
  label: string;
  status: 'WAITING' | 'DONE' | 'REFUSED';
  attempts: number;
  nextTryAt: string;
  problem: string | null;
  /** The words of the other system. */
  answer: string | null;
  createdAt: string;
  doneAt: string | null;
}

export interface ConnectionState {
  name: ConnectionName;
  mode: ConnectionMode;
  waiting: number;
  refused: number;
  done: number;
  lastDoneAt: string | null;
}

export interface VisitConnections {
  documents: {
    id: string;
    kind: 'RECORD' | 'PRESCRIPTION' | 'ADDENDUM';
    refId: string;
    signerName: string;
    signedAt: string;
  }[];
  jobs: ConnectionJob[];
  signature: ConnectionMode;
  prescription: ConnectionMode;
}

export interface CheckedDocument {
  isIntact: boolean;
  isFromHere: boolean;
  signerName: string;
  signedAt: string;
}

export type Service = 'prescriptions' | 'signatures' | 'invoices' | 'messages' | 'zalo' | 'payments';
export const MODES = ['ok', 'slow', 'error', 'duplicate', 'refuse'] as const;
export type Mode = (typeof MODES)[number];

export interface SimulatorState {
  modes: { service: Service; mode: Mode }[];
  log: { at: string; path: string; mode: Mode; status: number }[];
}

const blob = async (url: string) => (await apiClient.get<Blob>(url, { responseType: 'blob' })).data;

export const connectionsApi = {
  overview: () => dataOf<{ connections: ConnectionState[]; problems: ConnectionJob[] }>(apiClient.get('connections')),
  retry: (id: string) => dataOf<ConnectionJob>(apiClient.post(`connections/jobs/${id}/retry`)),
  check: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return dataOf<CheckedDocument>(
      apiClient.post('connections/check-document', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
    );
  },
  ofVisit: (visitId: string) => dataOf<VisitConnections>(apiClient.get(`visits/${visitId}/connections`)),
  signedPdf: (visitId: string, id: string) => blob(`visits/${visitId}/signed-documents/${id}`),
  fhir: (visitId: string) => blob(`visits/${visitId}/fhir`),

  simulator: () => dataOf<SimulatorState>(apiClient.get('dev/simulator')),
  setSimulator: (service: Service, mode: Mode) =>
    dataOf<SimulatorState>(apiClient.put('dev/simulator', { service, mode })),
};
