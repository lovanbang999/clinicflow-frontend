import type { StaffRole } from '@/lib/auth/permissions';
import type { Gender } from './user';

export type VisitStatus = 'OPEN' | 'CLINICALLY_FINISHED' | 'CLOSED' | 'LEFT_EARLY';

/** Where the patient is now. */
export type VisitStation =
  | 'WAITING_VITALS'
  | 'WAITING_DOCTOR'
  | 'WITH_DOCTOR'
  | 'DIAGNOSTICS'
  | 'AWAITING_CONCLUSION'
  | 'CHECKOUT'
  | 'GONE_HOME';

export type PriorityReason = 'AGE_75' | 'UNDER_6' | 'PREGNANT' | 'OTHER';
export type AllergyStatus = 'UNKNOWN' | 'NONE' | 'KNOWN';
export type DispenseStatus = 'WAITING' | 'READY' | 'DISPENSED' | 'ELSEWHERE';
export type OrderProgress = 'ORDERED' | 'IN_PROGRESS' | 'AWAITING_APPROVAL' | 'APPROVED' | 'SEEN' | 'NOT_DONE';

export interface Named {
  id: string;
  fullName: string;
}

export interface Allergy {
  id: string;
  substance: string;
  reaction?: string | null;
  /** The patient added it online and nobody at the clinic has asked yet. */
  needsConfirming?: boolean;
}

export interface VisitPatient {
  id: string;
  patientCode: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  phone?: string | null;
  /** Only for roles that may read allergies. */
  allergyStatus?: AllergyStatus;
  allergyList?: Allergy[];
}

export interface Relative {
  id?: string;
  fullName: string;
  relation: string;
  phone?: string | null;
  isGuardian?: boolean;
}

export interface VisitDoctor {
  doctorId: string;
  role: 'IN_CHARGE' | 'INVITED';
  status: 'WAITING' | 'EXAMINING' | 'SIGNED' | 'CANCELLED';
  doctor: Named;
  referralQuestion?: string | null;
  opinion?: string | null;
}

export interface Vitals {
  systolic?: number | null;
  diastolic?: number | null;
  heartRate?: number | null;
  respiratoryRate?: number | null;
  temperature?: number | string | null;
  spO2?: number | null;
  weightKg?: number | string | null;
  heightCm?: number | string | null;
}

/** One measured value with the range that was normal when it was measured. */
export interface ResultValue {
  id?: string;
  code: string;
  name: string;
  nameEn?: string | null;
  unit?: string | null;
  value: number | string;
  low?: number | string | null;
  high?: number | string | null;
  criticalLow?: number | string | null;
  criticalHigh?: number | string | null;
  isAbnormal?: boolean;
  isCritical?: boolean;
}

export interface ServiceParameter {
  id: string;
  code: string;
  name: string;
  nameEn?: string | null;
  unit?: string | null;
  low?: string | null;
  high?: string | null;
  criticalLow?: string | null;
  criticalHigh?: string | null;
}

export interface OrderService {
  isProcedure: boolean;
  needsSample: boolean;
  radiation: boolean;
  invasive: boolean;
  usesMedicine: boolean;
  observeMinutes: number;
  fastingHours?: number;
  preparationNotes?: string | null;
  parameters?: ServiceParameter[];
}

export interface CriticalAlert {
  id: string;
  orderId: string;
  visitId: string;
  finding: string;
  raisedAt: string;
  calledAt: string | null;
  calledTo?: string | null;
  acknowledgedAt: string | null;
  action?: string | null;
  escalatedAt?: string | null;
}

export interface UsedMedicine {
  name: string;
  dose?: string;
  lot?: string;
  expiry?: string;
}

export interface ProcedureRecord {
  note: string | null;
  consentBy: string | null;
  consentRelation: string | null;
  doneAt: string;
  observeUntil: string | null;
  endedAt: string | null;
  endedEarlyReason: string | null;
  reaction: string | null;
  medicines: { id: string; name: string; dose: string | null; lot: string | null; expiry: string | null }[];
}

export interface VisitOrder {
  id: string;
  serviceId: string;
  serviceName: string;
  progress: OrderProgress;
  performerType: 'TECHNICIAN' | 'DOCTOR';
  performedBy: string | null;
  performer?: Named | null;
  queueNumber?: number | null;
  paidAt?: string | null;
  resultText?: string | null;
  specialistNote?: string | null;
  explanation?: string | null;
  isAbnormal?: boolean | null;
  resultFileUrl?: string | null;
  files?: string[];
  values?: ResultValue[];
  previousResults?: unknown;
  sampleCode: string | null;
  sampledAt: string | null;
  sentOutTo: string | null;
  sentOutAt: string | null;
  carrier: string | null;
  expectedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  approvedAt: string | null;
  seenAt?: string | null;
  redoReason: string | null;
  notDoneReason?: string | null;
  repeatReason: string | null;
  radiationReason: string | null;
  createdAt: string;
  orderNote?: string | null;
  service: OrderService | null;
  alert?: CriticalAlert | null;
  procedure?: ProcedureRecord | null;
}

/** An order on the list of whoever does it. */
export interface WorkOrder extends VisitOrder {
  isPaid: boolean;
  orderedByName: string | null;
  resultBy: string | null;
  approvedBy: string | null;
  visit: {
    id: string;
    code: string;
    status: VisitStatus;
    urgent: boolean;
    pregnant: boolean | null;
    visitDate: string;
    priorityReason: PriorityReason | null;
    doctor: Named;
    patientProfile: VisitPatient;
  };
}

export interface MedicineQuestion {
  id: string;
  medicineName: string;
  question: string;
  answer: string | null;
  askedById?: string;
  createdAt: string;
  answeredAt: string | null;
}

export const DISCOUNT_REASONS = ['HARDSHIP', 'STAFF_FAMILY', 'REGULAR_PATIENT', 'CLINIC_MISTAKE', 'OTHER'] as const;
export type DiscountReason = (typeof DISCOUNT_REASONS)[number];

export interface DiscountRequest {
  id: string;
  visitId: string;
  percent: number;
  reason: DiscountReason;
  note: string | null;
  status: 'PENDING' | 'APPROVED' | 'REFUSED' | 'DROPPED';
  createdAt: string;
}

/** What every board shows about a visit. */
export interface BoardVisit {
  id: string;
  code: string;
  bookingId: string | null;
  status: VisitStatus;
  station: VisitStation;
  stationSince: string;
  urgent: boolean;
  priorityReason: PriorityReason | null;
  pregnant?: boolean | null;
  pausedAt: string | null;
  missedCalls: number;
  arrivedAt: string;
  seenAt: string | null;
  signedAt: string | null;
  endedAt: string | null;
  endReason: string | null;
  /** Why somebody without an appointment came. */
  patientNotes?: string | null;
  visitDate: string;
  doctorId: string;
  currentDoctorId: string;
  doctor: Named;
  currentDoctor: Named;
  booking: { id: string; startTime: string | null; patientNotes?: string | null } | null;
  patientProfile: VisitPatient;
  doctors: VisitDoctor[];
  orders: VisitOrder[];
  medicineQuestions: MedicineQuestion[];
  vitals: Vitals | null;
  /** Names of the measured values outside the usual range. */
  unusualVitals?: (keyof Vitals)[];
  /** Something is still to be paid. */
  owes: boolean;
  getsBack: boolean;
  medicineStep: DispenseStatus | null;
  dueAmount?: number;
  refundAmount?: number;
  discountRequests?: DiscountRequest[];
  /** The place in the doctor's queue, from 0. */
  place?: number | null;
}

export interface Charge {
  id: string;
  kind: 'CONSULTATION' | 'SERVICE' | 'PROCEDURE' | 'MEDICINE' | 'OTHER';
  refId: string | null;
  name: string;
  quantity: number;
  listPrice: number;
  discount: number;
  discountReason: DiscountReason | null;
  amount: number;
  status: 'UNPAID' | 'PAID' | 'OWED' | 'REFUNDED' | 'DROPPED';
  refundDue: boolean;
}

export type PayMethod = 'CASH' | 'BANK_TRANSFER' | 'CARD';

export interface Receipt {
  id: string;
  number: string;
  kind: 'PAYMENT' | 'REFUND';
  method: PayMethod;
  amount: number;
  note: string | null;
  createdAt: string;
  visitId: string;
  lines: { id: string; chargeId: string; name: string; quantity: number; amount: number }[];
  createdBy: Named | null;
  printCount?: number;
  _count?: { prints: number };
  visit?: { id: string; code: string; patientProfile: { fullName: string; patientCode: string } };
}

export interface PrescribedMedicine {
  id: string;
  medicineId: string | null;
  medicineName: string;
  dosage: string;
  frequency: string;
  routeCode: string | null;
  frequencyCode: string | null;
  timingCode: string | null;
  durationDays: number | null;
  quantity: number;
  unit: string;
  instructions: string | null;
  allergyReason: string | null;
  interactionReason: string | null;
  dispensed?: { lot: string; quantity: number; expiry?: string }[];
}

export interface Prescription {
  id: string;
  code: string | null;
  notes: string | null;
  createdAt: string;
  signedAt: string | null;
  dispenseStatus: DispenseStatus;
  replacesId: string | null;
  replaceReason: string | null;
  accompaniedBy: string | null;
  items: PrescribedMedicine[];
}

export interface TransferLetter {
  condition: string;
  treatment: string;
  plan?: string;
  transport: string;
  emergency?: boolean;
  companion?: string;
  contact?: string;
}

export interface VisitRecord extends Vitals {
  id: string;
  version: number;
  bmi?: string | null;
  chiefComplaint: string | null;
  illnessHistory: string | null;
  medicalHistory: string | null;
  familyHistory: string | null;
  clinicalFindings: string | null;
  organExam: Record<string, string> | null;
  preliminaryDiagnosis: string | null;
  diagnosisCode: string | null;
  diagnosisName: string | null;
  secondaryDiagnoses: { code: string; name: string }[] | null;
  treatmentPlan: string | null;
  doctorNotes: string | null;
  advice: string | null;
  outcome: string | null;
  followUpDate: string | null;
  followUpNote: string | null;
  transferTo: string | null;
  transferReason: string | null;
  transferLetter: TransferLetter | null;
  retention: 'ORDINARY' | 'ACCIDENT' | 'DEATH';
  signedAt: string | null;
  signedById: string | null;
  retainUntil: string | null;
  isFinalized: boolean;
  prescription: Prescription | null;
  allPrescriptions: Prescription[];
  snapshot: { hash: string; signedAt: string } | null;
  addenda: { id: string; reason: string; content: string; signedAt: string; authorName?: string | null }[];
}

/** One visit with everything the viewer may see of it. */
export interface VisitDetail extends Omit<
  BoardVisit,
  'vitals' | 'owes' | 'getsBack' | 'medicineStep' | 'patientProfile'
> {
  version: number;
  patientProfile: VisitPatient & {
    address?: string | null;
    nationalId?: string | null;
    occupation?: string | null;
    ethnicity?: string | null;
    nationality?: string | null;
    familyHistory?: string | null;
    allergiesAskedAt?: string | null;
    relatives?: Relative[];
  };
  charges: Charge[];
  receipts: Receipt[];
  discountRequests: DiscountRequest[];
  medicalRecord: VisitRecord | null;
  diseaseReports?: { id: string; name: string; detectedAt: string; reportedAt: string | null }[];
}

/** The rules the owner set for the visit. */
export interface FlowConfig {
  payBefore: boolean;
  vitals: boolean;
  approveResults: boolean;
  pharmacy: boolean;
  procedures: boolean;
  outsideLab: boolean;
  followUpFeePercent: number;
  followUpGraceDays: number;
  secondDoctorFeePercent: number;
  cashierMaxDiscount: number;
  /** Patients may chat with the assistant. Also needs a key on the server. */
  assistant: boolean;
}

export interface PharmacyVisit {
  id: string;
  code: string;
  status: VisitStatus;
  urgent: boolean;
  visitDate: string;
  signedAt: string;
  doctor: Named;
  patientProfile: VisitPatient;
  medicineQuestions: MedicineQuestion[];
  prescription: Prescription;
  isPaid: boolean;
}

export interface StaffMember extends Named {
  roles: StaffRole[];
}
