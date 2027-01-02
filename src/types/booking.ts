import type { VisitPatient } from './visit';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CHECKED_IN = 'CHECKED_IN',
  IN_PROGRESS = 'IN_PROGRESS',
  AWAITING_RESULTS = 'AWAITING_RESULTS', // Patient is at the lab/procedure room
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  QUEUED = 'QUEUED',
  NO_SHOW = 'NO_SHOW',
}

export enum LabOrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

// Separate enum for VisitServiceOrder
export enum ServiceOrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface DoctorPatientSummary {
  id: string; // patientProfileId
  patientCode: string;
  fullName: string;
  phone: string | null;
  gender: VisitPatient['gender'];
  dateOfBirth: string | null;
  /** Visits to this doctor, with or without an appointment. */
  totalVisits: number;
  lastVisitDate: string;
  lastDiagnosis: string | null;
}
