import { apiClient } from '@/lib/api/client';

export type AllergyStatus = 'UNKNOWN' | 'NONE' | 'KNOWN';

export interface PatientAllergies {
  id: string;
  allergyStatus: AllergyStatus;
  allergyList: Array<{ id: string; substance: string; reaction?: string | null }>;
}

export interface SaveAllergiesDto {
  status: AllergyStatus;
  items?: Array<{ substance: string; reaction?: string }>;
}

export const VISIT_OUTCOMES = [
  'STABLE_HOME',
  'IMPROVED_OUTPATIENT',
  'UNCHANGED',
  'WORSE_TRANSFERRED',
  'PATIENT_REQUEST',
] as const;
export type VisitOutcome = (typeof VISIT_OUTCOMES)[number];

/** What the backend still wants to see in the record before the signature. */
export const REQUIRED_FIELDS = [
  'chiefComplaint',
  'illnessHistory',
  'exam',
  'diagnosis',
  'allergies',
  'prescriptionDetails',
  'dateOfBirth',
  'weight',
  'accompaniedBy',
  'outcome',
  'transfer',
] as const;
export type RequiredField = (typeof REQUIRED_FIELDS)[number];

export const visitsApi = {
  missing: async (visitId: string): Promise<RequiredField[]> => {
    const res = await apiClient.get(`visits/${visitId}/missing`);
    return res.data.data.required;
  },

  /** Locks the record. Changes after this are addenda. */
  sign: async (visitId: string): Promise<void> => {
    await apiClient.post(`visits/${visitId}/sign`, {});
  },

  allergies: async (patientId: string): Promise<PatientAllergies> => {
    const res = await apiClient.get(`patients/${patientId}/allergies`);
    return res.data.data;
  },

  saveAllergies: async (patientId: string, dto: SaveAllergiesDto): Promise<PatientAllergies> => {
    const res = await apiClient.put(`patients/${patientId}/allergies`, dto);
    return res.data.data;
  },
};
