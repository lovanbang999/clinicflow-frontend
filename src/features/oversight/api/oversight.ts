import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';

interface Patient {
  id: string;
  fullName: string;
  patientCode: string;
}

export interface Finding {
  key: string;
  finding:
    | 'SEAL_BROKEN'
    | 'NOT_SIGNED'
    | 'RESULT_CRITICAL'
    | 'RESULT_UNSEEN'
    | 'PATIENT_DETAILS'
    | 'CORRECTED'
    | 'PRESCRIPTION_REPLACED'
    | 'SECTIONS'
    | 'EMERGENCY';
  tone: 'BAD' | 'WARN' | 'INFO';
  fields: PatientNeed[];
  visitId: string | null;
  visitCode: string | null;
  patient: Patient;
  who: string;
  at: string;
  note: string | null;
}

export type PatientNeed =
  | 'dateOfBirth'
  | 'gender'
  | 'phone'
  | 'nationalId'
  | 'address'
  | 'occupation'
  | 'ethnicity'
  | 'dataNoticeAt'
  | 'medicalHistory'
  | 'treatmentPlan';

export interface SignedPage {
  visits: {
    id: string;
    code: string;
    visitDate: string;
    signedAt: string;
    doctor: { id: string; fullName: string };
    patientProfile: Patient;
    medicalRecord: { diagnosisCode: string | null; diagnosisName: string | null } | null;
  }[];
  pagination: { total: number; page: number; totalPages: number };
}

export interface Limit {
  id: string;
  code: string;
  name: string;
  nameEn: string | null;
  unit: string;
  low: number | null;
  high: number | null;
  criticalLow: number | null;
  criticalHigh: number | null;
  isSigned: boolean;
  service: { id: string; name: string };
}

export interface Limits {
  signedAt: string | null;
  signedBy: string | null;
  /** Limits nobody has signed. They raise no alarm yet. */
  waiting: number;
  limits: Limit[];
}

export const DUTY_KEYS = [
  'EMR_RULES',
  'SIGNATURES',
  'NATIONAL_PRESCRIPTIONS',
  'HEALTH_BOOK',
  'IMPACT_ASSESSMENT',
  'BREACH_PLAN',
  'SECURITY_LEVEL',
  'BACKUPS',
  'PUBLIC_NOTICES',
] as const;
export type DutyKey = (typeof DUTY_KEYS)[number];

export interface ComplianceOverview {
  duties: { key: DutyKey; doneAt: string | null; doneBy: string | null }[];
  deadline: string;
  daysLeft: number;
  /** The owner only gets the number, the clinical lead the names. */
  incomplete: { count: number; patients: (Patient & { missing: PatientNeed[] })[] };
  clinic: {
    name: string | null;
    licenseNumber: string | null;
    facilityCode: string | null;
    lead: { fullName: string; licenseNumber: string | null } | null;
  };
  openRequests: number | null;
}

export const REQUEST_KINDS = ['ACCESS', 'COPY', 'CORRECT', 'DELETE', 'RESTRICT', 'WITHDRAW_CONSENT'] as const;
export type RequestKind = (typeof REQUEST_KINDS)[number];

export interface DataRequest {
  id: string;
  number: string;
  kind: RequestKind;
  detail: string;
  receivedAt: string;
  dueOn: string;
  status: 'OPEN' | 'DONE' | 'REFUSED';
  isLate: boolean;
  result: string | null;
  resolvedAt: string | null;
  resolvedBy: string | null;
  patientProfile: Patient;
}

export const oversightApi = {
  findings: () => dataOf<Finding[]>(apiClient.get('review/findings')),
  reviewed: (key: string) => dataOf<Finding[]>(apiClient.post('review/findings/reviewed', { key })),
  signed: (page: number) => dataOf<SignedPage>(apiClient.get('review/signed', { params: { page } })),
  limits: () => dataOf<Limits>(apiClient.get('review/limits')),
  signLimits: (limits: { id: string; low?: number; high?: number }[]) =>
    dataOf<Limits>(apiClient.put('review/limits', { limits })),

  overview: () => dataOf<ComplianceOverview>(apiClient.get('compliance')),
  setDuty: (key: DutyKey, isDone: boolean) =>
    dataOf<ComplianceOverview>(apiClient.put(`compliance/duties/${key}`, { isDone })),
  requests: () => dataOf<DataRequest[]>(apiClient.get('compliance/requests')),
  addRequest: (input: { patientProfileId: string; kind: RequestKind; detail: string; receivedOn: string }) =>
    dataOf<DataRequest[]>(apiClient.post('compliance/requests', input)),
  finishRequest: (id: string, input: { status: 'DONE' | 'REFUSED'; result: string }) =>
    dataOf<DataRequest[]>(apiClient.post(`compliance/requests/${id}/done`, input)),
};
