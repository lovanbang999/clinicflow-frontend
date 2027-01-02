import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { CriticalAlert, Gender, StaffMember } from '@/types';

export const INCIDENT_KINDS = [
  'DRUG_REACTION',
  'MEDICATION_ERROR',
  'WRONG_IDENTITY',
  'PROCEDURE',
  'FALL',
  'EQUIPMENT',
  'OTHER',
] as const;
export type IncidentKind = (typeof INCIDENT_KINDS)[number];

/** Levels of circular 43/2018, from a near miss to a death. */
export const INCIDENT_LEVELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] as const;
export type IncidentLevel = (typeof INCIDENT_LEVELS)[number];

export interface IncidentInput {
  kind: IncidentKind;
  level: IncidentLevel;
  visitId?: string;
  orderId?: string;
  patientProfileId?: string;
  place: string;
  happenedAt: string;
  medicine?: string;
  what: string;
  action: string;
  suggestion?: string;
  toldDoctor?: boolean;
  toldPatient?: boolean;
  toldFamily?: boolean;
  witness?: string;
}

interface Patient {
  id: string;
  fullName: string;
  patientCode: string;
  dateOfBirth: string | null;
  gender: Gender | null;
}

export interface Incident extends Omit<IncidentInput, 'medicine' | 'suggestion' | 'witness'> {
  id: string;
  number: string;
  medicine: string | null;
  suggestion: string | null;
  witness: string | null;
  status: 'OPEN' | 'CLOSED';
  createdAt: string;
  isSevere: boolean;
  callDueAt: string;
  patient: Patient | null;
  reportedBy: string | null;
  seenAt: string | null;
  calledAt: string | null;
  calledTo: string | null;
  cause: string | null;
  prevention: string | null;
  responsibleId: string | null;
  responsible: string | null;
  dueOn: string | null;
  sentOn: string | null;
  sentTo: string | null;
  closedAt: string | null;
  closedBy: string | null;
}

export interface IncidentReview {
  level: IncidentLevel;
  cause?: string;
  prevention?: string;
  responsibleId?: string;
  dueOn?: string;
  sentOn?: string;
  sentTo?: string;
  close?: boolean;
}

export const CERTAINTIES = ['SUSPECTED', 'CONFIRMED'] as const;
export const REPORT_WAYS = ['PHONE', 'IN_PERSON', 'ELECTRONIC'] as const;

export interface DiseaseReport {
  id: string;
  code: string;
  name: string;
  step: 'REPORT' | 'CASE_CODE' | 'DONE' | 'WITHDRAWN';
  detectedAt: string;
  dueAt: string;
  isUrgent: boolean;
  isLate: boolean;
  onsetOn: string | null;
  certainty: (typeof CERTAINTIES)[number] | null;
  exposure: string | null;
  reportedHow: (typeof REPORT_WAYS)[number] | null;
  receivedBy: string | null;
  reportedAt: string | null;
  reportedBy: string | null;
  caseCode: string | null;
  caseCodeAt: string | null;
  caseCodeBy: string | null;
  correction: string | null;
  correctedAt: string | null;
  correctedBy: string | null;
  withdrawnReason: string | null;
  withdrawnAt: string | null;
  withdrawnBy: string | null;
  visit: {
    id: string;
    code: string;
    visitDate: string;
    doctor: { fullName: string };
    orders: { id: string; serviceId: string | null; serviceName: string }[];
    patientProfile: Patient & {
      phone: string | null;
      address: string | null;
      occupation: string | null;
      workplace: string | null;
    };
  };
}

export interface DiseaseBoard {
  reports: DiseaseReport[];
  list: {
    diseases: { code: string; name: string; isActive: boolean }[];
    signedAt: string | null;
    signedBy: string | null;
  };
  /** Whom to call, from the clinic settings. */
  station: { name: string | null; phone: string | null };
}

export interface DiseaseReported {
  onsetOn: string;
  certainty: (typeof CERTAINTIES)[number];
  exposure?: string;
  how: (typeof REPORT_WAYS)[number];
  receivedBy: string;
}

export interface SafetyAlerts {
  critical: (CriticalAlert & { serviceName: string; patientName: string; isMine: boolean })[];
  diseases: DiseaseReport[];
  severeIncidents: { id: string; number: string; level: IncidentLevel; createdAt: string }[];
}

export const safetyApi = {
  alerts: () => dataOf<SafetyAlerts>(apiClient.get('safety/alerts')),
  incidents: () => dataOf<Incident[]>(apiClient.get('safety/incidents')),
  report: (input: IncidentInput) => dataOf<Incident>(apiClient.post('safety/incidents', input)),
  staff: () => dataOf<StaffMember[]>(apiClient.get('safety/incidents/staff')),
  seen: (id: string) => dataOf<Incident[]>(apiClient.post(`safety/incidents/${id}/seen`)),
  called: (id: string, input: { to: string; at: string }) =>
    dataOf<Incident[]>(apiClient.post(`safety/incidents/${id}/called`, input)),
  review: (id: string, input: IncidentReview) =>
    dataOf<Incident[]>(apiClient.patch(`safety/incidents/${id}`, input)),

  diseases: () => dataOf<DiseaseBoard>(apiClient.get('safety/diseases')),
  signDiseases: (codes: string[]) => dataOf<DiseaseBoard>(apiClient.put('safety/diseases/list', { codes })),
  diseaseReported: (id: string, input: DiseaseReported) =>
    dataOf<DiseaseBoard>(apiClient.post(`safety/diseases/${id}/reported`, input)),
  caseCode: (id: string, code: string) =>
    dataOf<DiseaseBoard>(apiClient.post(`safety/diseases/${id}/case-code`, { code })),
  correctDisease: (id: string, reason: string) =>
    dataOf<DiseaseBoard>(apiClient.post(`safety/diseases/${id}/correction`, { reason })),
  withdrawDisease: (id: string, reason: string) =>
    dataOf<DiseaseBoard>(apiClient.post(`safety/diseases/${id}/withdraw`, { reason })),
};
