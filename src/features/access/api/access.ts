import { apiClient } from '@/lib/api/client';
import type { ApiResponse, Gender, PaginatedResult } from '@/types';

export const AUDIT_ACTIONS = [
  'RECORD_VIEW',
  'RECORD_EDIT',
  'RECORD_PRINT',
  'RECORD_EXPORT',
  'RECORD_DENIED',
  'PAGE_DENIED',
  'PATIENT_EDIT',
  'PATIENT_MERGE',
  'PATIENT_UNMERGE',
  'EMERGENCY_OPEN',
  'EMERGENCY_REVIEW',
  'STAFF_CREATE',
  'STAFF_ROLES',
  'STAFF_PASSWORD_RESET',
  'STAFF_LOCK',
  'STAFF_UNLOCK',
  'REPORT_EXPORT',
  'PRICE_CHANGE',
  'CATALOGUE_STOP',
  'CATALOGUE_RESUME',
  'SETTINGS_CHANGE',
  'LIMITS_SIGN',
  'REVIEW_DONE',
  'INCIDENT_CALL',
  'INCIDENT_SAVE',
  'INCIDENT_CLOSE',
  'DISEASE_REPORT',
  'DISEASE_CASE_CODE',
  'DISEASE_CORRECT',
  'DISEASE_WITHDRAW',
  'DISEASE_LIST_SIGN',
  'DATA_REQUEST_NEW',
  'DATA_REQUEST_DONE',
  'DUTY_CHANGE',
  'FAMILY_ADD',
  'FAMILY_REMOVE',
  'FAMILY_VERIFY',
  'FAMILY_REFUSE',
  'PHONE_CHANGE',
  'PHONE_CHECKED',
  'CONSENT_CHANGE',
  'ALLERGY_REPORT',
  'SCREEN_CHANGE',
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

interface PatientName {
  id?: string;
  fullName: string;
  patientCode: string;
}

export interface AuditLogEntry {
  id: string;
  createdAt: string;
  action: AuditAction;
  entityType: string;
  entityId: string | null;
  /** The roles held at that moment, for example "DOCTOR,CLINICAL_LEAD". */
  actorRoles: string | null;
  ipAddress: string | null;
  newValue: Record<string, unknown> | null;
  actor: { id: string; fullName: string; username: string | null } | null;
  patient: PatientName | null;
}

export interface AuditLogQuery {
  action?: AuditAction;
  search?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface EmergencyAccess {
  id: string;
  patientProfileId: string;
  reason: string;
  createdAt: string;
  expiresAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  user: { id: string; fullName: string; username: string | null };
  reviewer: { id: string; fullName: string } | null;
  patientProfile: PatientName;
}

export interface EmergencyPatient {
  id: string;
  fullName: string;
  patientCode: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  /** The doctor treats this patient or has an open access already. */
  canOpen: boolean;
}

async function read<T>(request: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  return (await request).data.data as T;
}

export const accessApi = {
  logDeniedPage: (path: string) => apiClient.post('/access/denied-pages', { path: path.slice(0, 191) }),

  getLogs: (params: AuditLogQuery) => read<PaginatedResult<AuditLogEntry>>(apiClient.get('/access/logs', { params })),

  findPatient: (q: string) => read<EmergencyPatient>(apiClient.get('/access/emergency/patient', { params: { q } })),

  getMyOpenAccesses: () => read<EmergencyAccess[]>(apiClient.get('/access/emergency/active')),

  openEmergency: (patientProfileId: string, reason: string) =>
    read<EmergencyAccess>(apiClient.post('/access/emergency', { patientProfileId, reason })),

  reviewEmergency: (id: string, note?: string) =>
    apiClient.patch(`/access/emergency/${id}/review`, { note: note || undefined }),
};
