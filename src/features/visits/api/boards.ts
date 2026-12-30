import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { BoardVisit, CriticalAlert, PharmacyVisit, VisitOrder, VisitPatient, WorkOrder } from '@/types';

export interface LateResult extends VisitOrder {
  visit: { id: string; code: string; visitDate: string; patientProfile: VisitPatient };
}

export interface DoctorBoard {
  visits: BoardVisit[];
  /** Results that came back after the record was signed. */
  lateResults: LateResult[];
  alerts: CriticalAlert[];
}

export interface UsableBatch {
  id: string;
  medicineId: string;
  lot: string;
  expiry: string | null;
  quantity: number;
}

/** The work of today, one list per station. */
export const boardsApi = {
  day: () => dataOf<BoardVisit[]>(apiClient.get('boards/day')),
  doctor: () => dataOf<DoctorBoard>(apiClient.get('boards/doctor')),
  lab: () => dataOf<WorkOrder[]>(apiClient.get('boards/lab')),
  procedures: () => dataOf<WorkOrder[]>(apiClient.get('boards/procedures')),
  cashier: () => dataOf<BoardVisit[]>(apiClient.get('boards/cashier')),
  /** Batches that may be handed out, the first to expire first. */
  batches: (medicineIds: string[]) =>
    dataOf<UsableBatch[]>(apiClient.get('boards/batches', { params: { medicineIds: medicineIds.join(',') } })),
  pharmacy: () => dataOf<PharmacyVisit[]>(apiClient.get('boards/pharmacy')),
};
