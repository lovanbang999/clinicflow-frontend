import { apiClient } from '@/lib/api/client';

export type LabFormType = 'BLOOD_LAB' | 'IMAGING' | 'ECG' | 'ENDOSCOPY' | 'SPIROMETRY' | 'GENERAL';

export interface LabResult {
  id: string;
  resultText?: string;
  resultFileUrl?: string;
  isAbnormal?: boolean;
  abnormalNote?: string;
  recordedBy: string;
  resultDate: string;
}

export interface LabOrder {
  id: string;
  bookingId: string;
  testName: string;
  testDescription?: string;
  serviceId?: string;
  status: 'PENDING' | 'PAID' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  orderedAt: string;
  assignedTechnicianId?: string | null;
  result?: LabResult;
  service?: {
    id: string;
    name: string;
    price?: number;
    labFormType?: LabFormType;
    categoryId?: string;
  };
  assignedTechnician?: {
    id: string;
    fullName: string;
    avatar?: string | null;
  } | null;
  // Included in pending lists
  patientProfile?: {
    fullName: string;
    patientCode: string;
    gender?: string;
    dateOfBirth?: string;
  };
  booking?: {
    bookingCode: string;
    doctor: { fullName: string; specialties?: string[] };
  };
  medicalRecord?: {
    bloodPressure?: string | null;
    heartRate?: number | null;
    temperature?: number | null;
    spO2?: number | null;
    weightKg?: number | null;
    heightCm?: number | null;
    bmi?: number | null;
    chiefComplaint?: string | null;
    clinicalFindings?: string | null;
    doctorNotes?: string | null;
    allergies?: string | null;
    diagnosisName?: string | null;
  };
  recentResults?: (LabOrder & {
    assignedTechnician?: { fullName: string } | null;
  })[];
}

export const labOrdersApi = {

  uploadResultFile: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/upload/lab-result', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data.url;
  },
};
