import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { CriticalAlert } from '@/types';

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

export interface Incident extends IncidentInput {
  id: string;
  number: string;
  status: 'OPEN' | 'CLOSED';
  reportedBy: string | null;
  createdAt: string;
}

export interface DiseaseReport {
  id: string;
  code: string;
  name: string;
  detectedAt: string;
  dueAt: string;
  isUrgent: boolean;
  visit: { id: string; code: string; patientProfile: { id: string; fullName: string; patientCode: string } };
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
  diseases: () => dataOf<DiseaseReport[]>(apiClient.get('safety/diseases')),
  diseaseReported: (id: string, how: string) =>
    dataOf<unknown>(apiClient.post(`safety/diseases/${id}/reported`, { how })),
};
