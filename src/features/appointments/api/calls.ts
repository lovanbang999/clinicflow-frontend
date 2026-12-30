import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { Relative } from '@/types';

export type CallKind = 'DOCTOR_AWAY' | 'REMINDER' | 'FOLLOW_UP' | 'NO_SHOW';
export type CallResult =
  | 'WILL_COME'
  | 'RESCHEDULED'
  | 'CANCELLED'
  | 'BOOKED'
  | 'WILL_CALL'
  | 'NO_THANKS'
  | 'STOP_CALLING'
  | 'NO_ANSWER'
  | 'TEXT_SENT';

export interface CallTask {
  id: string;
  kind: CallKind;
  dueDate: string;
  doneAt: string | null;
  result: CallResult | null;
  bookingId: string | null;
  doctorId: string | null;
  doctorName: string | null;
  patient: {
    id: string;
    patientCode: string;
    fullName: string;
    dateOfBirth: string | null;
    phone: string | null;
    allowsReminders: boolean;
    relatives: Relative[];
  };
  booking: { id: string; bookingDate: string; startTime: string | null; doctorId: string } | null;
  /** The answers that fit this kind of call. */
  results: CallResult[];
  attempts: { id: string; result: CallResult; note: string | null; createdAt: string; by?: string | null }[];
}

export const callsApi = {
  list: () => dataOf<CallTask[]>(apiClient.get('calls')),
  record: (id: string, input: { result: CallResult; note?: string }) =>
    dataOf<unknown>(apiClient.post(`calls/${id}/attempts`, input)),
};
