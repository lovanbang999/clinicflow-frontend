import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { Gender, MessageChannel, Relative } from '@/types';

export const RELATIONS = [
  'FATHER',
  'MOTHER',
  'SPOUSE',
  'CHILD',
  'SIBLING',
  'GRANDPARENT',
  'GUARDIAN',
  'OTHER',
] as const;
export type Relation = (typeof RELATIONS)[number];

export interface PatientRow {
  id: string;
  patientCode: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  phone: string | null;
  nationalId: string | null;
  address: string | null;
  isGuest: boolean;
  createdAt: string;
  lastVisit: string | null;
  oldCodes: string[];
}

export interface NewPatient {
  fullName: string;
  dateOfBirth: string;
  gender: Gender;
  phone?: string;
  nationalId?: string;
  address?: string;
  relatives?: Relative[];
  /** Families share a phone: this is another person. */
  sharesPhone?: boolean;
}

export interface PatientDetails extends Partial<NewPatient> {
  email?: string;
  occupation?: string;
  workplace?: string;
  ethnicity?: string;
  nationality?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  dataNotice?: boolean;
  allowsReminders?: boolean;
  messageChannel?: MessageChannel;
  allowsStatistics?: boolean;
}

type Contact = Record<
  | 'email'
  | 'address'
  | 'occupation'
  | 'workplace'
  | 'ethnicity'
  | 'nationality'
  | 'emergencyContactName'
  | 'emergencyContactPhone',
  string | null
>;

export interface PatientMerge {
  id: string;
  goneCode: string;
  reason: string;
  createdAt: string;
  by: string | null;
}

export interface PatientFile extends Omit<PatientRow, 'lastVisit' | 'oldCodes'>, Contact {
  emergencyContactRelation: string | null;
  dataNoticeAt: string | null;
  allowsReminders: boolean;
  messageChannel: MessageChannel;
  allowsStatistics: boolean;
  relatives: (Relative & { id: string })[];
  visits: { id: string; code: string; visitDate: string; status: string; doctor: { fullName: string } }[];
  bookings: { id: string; bookingDate: string; startTime: string | null; doctor?: { fullName: string } }[];
  merges: PatientMerge[];
}

export type MergeCandidate = PatientRow & Contact & { bloodType: string | null; _count: { visits: number } };

export interface DuplicatePair {
  why: 'NATIONAL_ID' | 'NAME_AND_BIRTH' | 'NAME_AND_PHONE';
  patients: [MergeCandidate, MergeCandidate];
}

/** Somebody as they appear in the lists of online accounts. */
export type OnlinePerson = Pick<
  PatientRow,
  'id' | 'patientCode' | 'fullName' | 'dateOfBirth' | 'gender' | 'phone'
>;

export interface FamilyCheck {
  id: string;
  relation: Relation;
  createdAt: string;
  relative: OnlinePerson;
  holder: OnlinePerson | null;
  /** An adult has to be there and agree. */
  mustAgree: boolean;
  /** Profiles the clinic already has that may be the same person. */
  alike: OnlinePerson[];
}

export interface OnlineChecks {
  links: FamilyCheck[];
  newcomers: (OnlinePerson & { createdAt: string; alike: OnlinePerson[] })[];
}

export const patientsDeskApi = {
  online: () => dataOf<OnlineChecks>(apiClient.get('patients/online')),
  verifyFamily: (id: string, input: { note: string; agrees?: boolean }) =>
    dataOf<OnlineChecks>(apiClient.post(`patients/family-links/${id}/verify`, input)),
  refuseFamily: (id: string, reason: string) =>
    dataOf<OnlineChecks>(apiClient.post(`patients/family-links/${id}/refuse`, { reason })),
  phoneChecked: (id: string) => dataOf<OnlineChecks>(apiClient.post(`patients/${id}/phone-checked`)),
  search: (search?: string) =>
    dataOf<PatientRow[]>(apiClient.get('patients', { params: { search: search || undefined } })),
  create: (input: NewPatient) => dataOf<PatientFile>(apiClient.post('patients', input)),
  get: (id: string) => dataOf<PatientFile>(apiClient.get(`patients/${id}`)),
  update: (id: string, input: PatientDetails) =>
    dataOf<PatientFile>(apiClient.put(`patients/${id}`, input)),
  duplicates: () => dataOf<DuplicatePair[]>(apiClient.get('patients/duplicates')),
  merge: (input: {
    keptId: string;
    goneId: string;
    take: string[];
    reason: string;
    papersChecked: boolean;
  }) => dataOf<{ mergeId: string }>(apiClient.post('patients/merge', input)),
  undoMerge: (mergeId: string) => dataOf<unknown>(apiClient.post(`patients/merges/${mergeId}/undo`)),
  notDuplicates: (keptId: string, goneId: string) =>
    dataOf<unknown>(apiClient.post('patients/not-duplicates', { keptId, goneId })),
};
