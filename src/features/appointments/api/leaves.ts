import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { DayPart } from './appointments';

export interface LeaveInput {
  /** Without one the whole clinic is closed. */
  doctorId?: string;
  from: string;
  to: string;
  /** Without one the whole day. */
  part?: DayPart;
}

export interface Leave {
  id: string;
  doctorId: string | null;
  doctorName: string | null;
  fromDate: string;
  toDate: string;
  part: DayPart | null;
  /** Only the owner and the person who asked see it. */
  reason: string | null;
  status: 'PENDING' | 'APPROVED' | 'REFUSED' | 'WITHDRAWN';
  refuseReason: string | null;
  decidedBy: string | null;
  isOwn: boolean;
  /** How many appointments have to move, while it waits for an answer. */
  affected: number | null;
}

export interface LeavePreview {
  count: number;
  bookings: {
    id: string;
    bookingDate: string;
    startTime: string;
    doctorId: string;
    patientProfile: { id: string; fullName: string; patientCode: string };
  }[];
}

export const leavesApi = {
  list: () => dataOf<Leave[]>(apiClient.get('leaves')),
  preview: (params: LeaveInput) => dataOf<LeavePreview>(apiClient.get('leaves/preview', { params })),
  ask: (input: LeaveInput & { reason: string }) => dataOf<unknown>(apiClient.post('leaves', input)),
  approve: (id: string) => dataOf<unknown>(apiClient.post(`leaves/${id}/approve`)),
  refuse: (id: string, reason: string) =>
    dataOf<unknown>(apiClient.post(`leaves/${id}/refuse`, { reason })),
  withdraw: (id: string) => dataOf<unknown>(apiClient.post(`leaves/${id}/withdraw`)),
};
