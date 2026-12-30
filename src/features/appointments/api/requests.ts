import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { VisitPatient } from '@/types';

export type RequestDecision = 'WAITING' | 'APPROVED' | 'CHANGED' | 'POSTPONED' | 'DECLINED';

export interface RequestItem {
  id: string;
  serviceId: string;
  name: string;
  price: number;
  decision: RequestDecision;
  changedToServiceId: string | null;
  changedToName: string | null;
  reason: string | null;
}

export type CallReason = 'SYMPTOMS' | 'PREGNANT' | 'DIABETES';

/** What a patient asked for online. A wish: a doctor decides on each service. */
export interface ServiceRequest {
  id: string;
  bookingId: string;
  hasSymptoms: boolean | null;
  mayBePregnant: boolean | null;
  hasDiabetes: boolean | null;
  note: string | null;
  status: 'WAITING' | 'CONFIRMED' | 'REVIEWED' | 'CANCELLED';
  confirmedAt: string | null;
  callNote: string | null;
  cancelReason: string | null;
  createdAt: string;
  items: RequestItem[];
  /** Why the desk has to phone before it confirms. */
  callReasons: CallReason[];
  booking: {
    id: string;
    bookingCode: string;
    bookingDate: string;
    startTime: string;
    doctorId: string;
    status: string;
    doctor: { id: string; fullName: string };
    patientProfile: VisitPatient;
    visit: { id: string; status: string } | null;
  };
}

export interface Decision {
  itemId: string;
  decision: Exclude<RequestDecision, 'WAITING'>;
  changedToServiceId?: string;
  reason?: string;
}

export const requestsApi = {
  list: (status?: ServiceRequest['status']) =>
    dataOf<ServiceRequest[]>(apiClient.get('service-requests', { params: { status } })),
  toReview: () => dataOf<ServiceRequest[]>(apiClient.get('service-requests/to-review')),
  ofVisit: (visitId: string) =>
    dataOf<ServiceRequest | null>(apiClient.get(`service-requests/visit/${visitId}`)),
  confirm: (id: string, callNote?: string) =>
    dataOf<unknown>(apiClient.post(`service-requests/${id}/confirm`, { callNote })),
  decline: (id: string, reason: string) =>
    dataOf<unknown>(apiClient.post(`service-requests/${id}/decline`, { reason })),
  review: (id: string, items: Decision[]) =>
    dataOf<unknown>(apiClient.post(`service-requests/${id}/review`, { items })),
  /** Orders what was approved, in the visit that is open now. */
  order: (id: string) => dataOf<unknown>(apiClient.post(`service-requests/${id}/order`)),
};
