import { apiClient } from '@/lib/api/client';
import type { BoardVisit } from '@/types';
import { type SpecialistFindings } from '@/features/lab/types/specialist-findings.types';

export interface PatientMedicalProfile {
  id: string;
  patientCode?: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  phone?: string;
  bloodType?: string;
  heightCm?: number;
  weightKg?: number;
  allergies?: string;
  chronicConditions?: string;
  familyHistory?: string;
  occupation?: string;
  ethnicity?: string;
}

export interface VisitHistoryItem {
  id: string; // medicalRecord.id
  bookingId: string;
  patientProfileId: string;
  chiefComplaint?: string;
  clinicalFindings?: string;
  diagnosisCode?: string;
  diagnosisName?: string;
  treatmentPlan?: string;
  followUpDate?: string;
  followUpNote?: string;
  doctorNotes?: string;
  visitStep?: string;
  // Vitals
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  spO2?: number;
  weightKg?: number;
  heightCm?: number;
  createdAt: string;
  visit: {
    visitDate: string;
    arrivedAt: string;
    status: BoardVisit['status'];
    doctor: { id: string; fullName: string };
  } | null;
  /** Null for a patient who walked in. */
  booking: {
    id: string;
    bookingDate: string;
    status: string;
    reasonForVisit?: string;
    doctor: { id: string; fullName: string; title?: string };
    service: { id: string; name: string } | null;
  } | null;
  visitServiceOrders: Array<{
    id: string;
    status: string;
    resultText?: string;
    resultFileUrl?: string;
    isAbnormal?: boolean;
    abnormalNote?: string;
    service: { id: string; name: string };
  }>;
  labOrders?: Array<{
    id: string;
    status: string;
    testName: string;
    result?: {
      id: string;
      resultText?: string;
      resultFileUrl?: string;
      isAbnormal?: boolean;
    };
    service: { id: string; name: string };
  }>;
  prescription?: {
    id: string;
    notes?: string;
    items: Array<{
      id: string;
      medicineName: string;
      dosage: string;
      frequency: string;
      routeCode?: string | null;
      frequencyCode?: string | null;
      timingCode?: string | null;
      durationDays?: number;
      quantity: number;
      unit?: string;
      instructions?: string;
      medicineId?: string;
      unitPrice?: number;
    }>;
  };
}

export interface PatientHistoryResponse {
  patientProfile: PatientMedicalProfile;
  visits: VisitHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ICD10Record {
  code: string;
  /** The Ministry of Health's Vietnamese name, which goes into the record. */
  name: string;
  nameEn?: string | null;
}

export interface MedicineResponse {
  id: string;
  code: string;
  genericName: string;
  brandName?: string | null;
  concentration?: string | null;
  dosageForm?: string | null;
  defaultUnit: string;
  defaultPrice: number;
  isActive: boolean;
  stockQuantity: number;
  notes?: string | null;
}

export type ServiceOrderStatus = 'PENDING' | 'PAID' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface VisitServiceOrder {
  id: string;
  medicalRecordId: string;
  serviceId: string;
  bookingId: string;
  patientProfileId: string;
  status: ServiceOrderStatus;
  orderedBy: string;
  performedBy?: string;
  performer?: { id: string; fullName: string };
  resultText?: string;
  resultFileUrl?: string;
  isAbnormal?: boolean;
  abnormalNote?: string;
  startedAt?: string;
  completedAt?: string;
  paidAt?: string;
  queueNumber?: number;
  specialistNote?: string;
  findings?: SpecialistFindings;
  createdAt: string;
  service: {
    id: string;
    name: string;
    category?: string;
    serviceCode?: string;
    price?: number;
  };
  medicalRecord?: {
    id: string;
    chiefComplaint?: string;
    clinicalFindings?: string;
    doctorNotes?: string;
    diagnosisName?: string;
    allergies?: string;
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    spO2?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
    booking?: {
      id: string;
      bookingCode?: string;
      patientNotes?: string;
      doctor?: {
        fullName?: string;
        doctorProfile?: {
          specialties?: string[];
        };
      };
      patientProfile?: {
        fullName?: string;
        patientCode?: string;
        dateOfBirth?: string;
        gender?: string;
        phone?: string;
      };
    };
  };
}

// API

export const medicalRecordsApi = {

  // Search
  searchICD10: async (query: string) => {
    const res = await apiClient.get('medical-records/icd10', { params: { q: query } });
    return res.data.data as Array<{ code: string; name: string }>;
  },

  searchMedicines: async (query: string): Promise<MedicineResponse[]> => {
    const res = await apiClient.get('medical-records/medicines', { params: { q: query } });
    return res.data.data;
  },

  // Patient history
  getPatientHistory: async (patientProfileId: string, page = 1, limit = 10) => {
    const res = await apiClient.get(`medical-records/patient/${patientProfileId}/history`, {
      params: { page, limit },
    });
    return res.data.data;
  },

  // Patient Self-Service
  getMyVisits: async (page = 1, limit = 10) => {
    const res = await apiClient.get('medical-records/patient/my-visits', {
      params: { page, limit },
    });
    return res.data.data;
  },
  getPatientStats: async () => {
    const res = await apiClient.get('medical-records/patient/my-stats');
    return res.data.data;
  },
};
