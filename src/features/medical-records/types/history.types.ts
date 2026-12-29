export interface PatientHistoryItem {
  id: string;
  createdAt: string;
  visitStep: string;
  diagnosisName?: string;
  diagnosisCode?: string;
  treatmentPlan?: string;
  chiefComplaint?: string;
  heartRate?: string;
  bloodPressure?: string;
  temperature?: string;
  spO2?: string;
  doctorNotes?: string;
  booking?: {
    status?: string;
    bookingDate?: string;
    service?: { name: string };
    doctor?: { fullName: string };
  };
  prescription?: {
    notes?: string;
    items?: { 
      medicineName: string; 
      dosage: string; 
      frequency: string; 
      routeCode?: string | null;
      frequencyCode?: string | null;
      timingCode?: string | null;
      quantity: number; 
      unit: string; 
      durationDays?: number;
      instructions?: string;
    }[];
  };
  visitServiceOrders?: { 
    id: string; 
    status: string; 
    resultText?: string; 
    resultFileUrl?: string; 
    isAbnormal?: boolean; 
    service?: { name: string } 
  }[];
  labOrders?: {
    id: string;
    status: string;
    testName: string;
    result?: {
      id: string;
      resultText?: string;
      resultFileUrl?: string;
      isAbnormal?: boolean;
      abnormalNote?: string;
      resultDate?: string;
    };
    service: { id: string; name: string };
  }[];
}

export type VisitStatusFilter = 'ALL' | 'COMPLETED' | 'PENDING' | 'CANCELLED';

export type VisitTab = 'summary' | 'labs' | 'prescription';

/** Lab orders and service orders normalized to one shape for display. */
export interface VisitLabResult {
  id: string;
  testName: string;
  service?: { name?: string | null } | null;
  status: string;
  resultText?: string;
  resultFileUrl?: string;
  isAbnormal: boolean;
  abnormalNote?: string;
}
