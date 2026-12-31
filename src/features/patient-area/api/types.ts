import type { AllergyStatus, Gender, MessageChannel, OrderProgress } from '@/types';
import type { VisitOutcome } from '@/features/visits/api/visits';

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

/** The account holder or a relative. */
export interface FamilyMember {
  id: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  phone: string | null;
  age: number | null;
  isSelf: boolean;
  linkId: string | null;
  relation: Relation | null;
  status: 'WAITING' | 'VERIFIED' | 'REFUSED';
  /** The front desk has seen the papers: the record may be read. */
  canOpen: boolean;
  patientCode: string | null;
}

export interface NewPerson {
  fullName: string;
  dateOfBirth: string;
  gender: Gender;
  phone?: string;
  relation: Relation;
}

export interface Doctor {
  id: string;
  fullName: string;
  avatar: string | null;
  doctorProfile: {
    id: string;
    specialties: string[];
    room: { id: string; name: string } | null;
  } | null;
}

export interface BookableDoctor extends Doctor {
  doctorProfile:
    (NonNullable<Doctor['doctorProfile']> & { bio: string | null; yearsOfExperience: number | null }) | null;
  fee: number;
  days: { date: string; isOpen: boolean }[];
}

export interface BookableService {
  id: string;
  name: string;
  description: string | null;
  preparationNotes: string | null;
  fastingHours: number;
  durationMinutes: number;
  price: number;
  category: { id: string; name: string } | null;
}

export interface BookingOptions {
  /** Tests on an empty stomach begin before this time. */
  fastingUntil: string;
  doctors: BookableDoctor[];
  services: BookableService[];
}

export type Decision = 'WAITING' | 'APPROVED' | 'CHANGED' | 'POSTPONED' | 'DECLINED' | 'CANCELLED';

export interface AskedService {
  id: string;
  decision: Decision;
  reason: string | null;
  price: number;
  changedToName: string | null;
  service: { id: string; name: string; fastingHours: number; preparationNotes: string | null };
}

export const CANCEL_REASONS = ['BUSY', 'FEELS_BETTER', 'ELSEWHERE', 'OTHER'] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];

interface Owned {
  patientProfileId: string;
  patientName: string;
}

export interface MyAppointment extends Owned {
  id: string;
  bookingCode: string;
  bookingDate: string;
  startTime: string | null;
  endTime: string | null;
  appointment: 'BOOKED' | 'ARRIVED' | 'CANCELLED' | 'NO_SHOW';
  reason: string | null;
  doctor: Doctor;
  visitId: string | null;
  cancelReason: string | null;
  /** The words of the clinic, when the clinic cancelled. */
  clinicReason: string | null;
  isOpen: boolean;
  isConfirmed: boolean;
  isDoctorAway: boolean;
  request: {
    id: string;
    status: 'WAITING' | 'CONFIRMED' | 'REVIEWED' | 'CANCELLED';
    cancelReason: string | null;
    items: AskedService[];
    asksAboutDiabetes: boolean;
    lastMealAt: string | null;
  } | null;
}

export interface FollowUp extends Owned {
  visitId: string;
  doctor: Doctor;
  diagnosisName: string | null;
  followUpDate: string;
  /** What the visit costs until `priceUntil`. Null: the usual fee. */
  price: number | null;
  priceUntil: string | null;
}

export interface NewTime {
  doctorId: string;
  date: string;
  startTime: string;
}

export type VisitNow =
  | 'CALLED_ABSENT'
  | 'PAY_FIRST'
  | 'VITALS'
  | 'QUEUE'
  | 'WITH_DOCTOR'
  | 'PAY_TESTS'
  | 'TESTS'
  | 'RESULTS'
  | 'PAY_REST'
  | 'PHARMACY'
  | 'FINISHED';

export interface MyVitals {
  systolic: number | null;
  diastolic: number | null;
  heartRate: number | null;
  temperature: number | string | null;
  spO2: number | null;
  weightKg: number | string | null;
  heightCm: number | string | null;
  bmi?: number | string | null;
}

export interface MyVisit extends Owned {
  id: string;
  code: string;
  /** Null once the visit is over. */
  now: VisitNow | null;
  bookingId: string | null;
  visitDate: string;
  endReason: string | null;
  reason: string | null;
  doctor: Doctor;
  currentDoctor: Doctor;
  isSigned: boolean;
  diagnosisName: string | null;
  resultNames: { serviceId: string; serviceName: string }[];
  hasPrescription: boolean;
  vitals: MyVitals | null;
  dueAmount: number;
  /** How many are before them in the queue. */
  ahead: number | null;
  hasNews: boolean;
}

export interface MyResultValue {
  code: string;
  name: string;
  nameEn: string | null;
  unit: string | null;
  low: number | string | null;
  high: number | string | null;
  value: number | string;
  flag: 'HIGH' | 'LOW' | null;
  previous: number | string | null;
}

export interface MyResult {
  id: string;
  serviceId: string;
  serviceName: string;
  approvedAt: string | null;
  /** Dangerous, and no doctor has explained it yet. Nothing else is filled in. */
  isWithheld: boolean;
  explanation: string | null;
  resultText: string | null;
  isAbnormal: boolean | null;
  files: string[];
  values: MyResultValue[];
}

export type LatestResult = MyResult & Owned & { visitId: string; visitDate: string };

export type DayPart = 'MORNING' | 'NOON' | 'EVENING' | 'AS_NEEDED' | 'OTHER';

export interface MedicineItem {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  routeCode: string | null;
  frequencyCode: string | null;
  timingCode: string | null;
  durationDays: number;
  quantity: number;
  unit: string | null;
  instructions: string | null;
}

export interface Course extends MedicineItem, Owned {
  endsOn: string | null;
  daysLeft: number | null;
  isCurrent: boolean;
  isWaiting: boolean;
  isPaid: boolean;
  dayParts: DayPart[];
  visitId: string;
  visitDate: string;
  diagnosisName: string | null;
  doctorId: string;
}

export interface Replaced extends Owned {
  visitId: string;
  oldCode: string;
  reason: string;
  stopped: string[];
}

export interface MyAllergy {
  id: string;
  substance: string;
  reaction: string | null;
  /** Reported online: staff ask about it at the next visit. */
  needsConfirming: boolean;
}

export interface MyMedicines {
  people: { id: string; fullName: string; allergyStatus: AllergyStatus; allergyList: MyAllergy[] }[];
  courses: Course[];
  replaced: Replaced[];
}

export interface MyVisitDetail extends MyVisit {
  steps: {
    id: string;
    serviceId: string;
    serviceName: string;
    progress: OrderProgress;
    sentOutTo: string | null;
    expectedAt: string | null;
  }[];
  record: {
    signedAt: string;
    signedBy: string | null;
    reason: string | null;
    illnessHistory: string | null;
    diagnosisName: string | null;
    secondaryDiagnoses: string | null;
    advice: string | null;
    outcome: VisitOutcome | null;
    followUpDate: string | null;
    followUpNote: string | null;
    hasTransferLetter: boolean;
    addenda: { id: string; reason: string; content: string; signedAt: string; signedBy: string | null }[];
  } | null;
  otherDoctors: { doctor: Doctor; opinion: string | null }[];
  prescription: {
    id: string;
    code: string;
    signedAt: string | null;
    dispenseStatus: 'WAITING' | 'READY' | 'DISPENSED' | 'ELSEWHERE';
    replaceReason: string | null;
    replaces: { code: string } | null;
    items: MedicineItem[];
  } | null;
  results: MyResult[];
  resultsToCome: number;
}

export interface HomeData {
  people: FamilyMember[];
  here: MyVisit[];
  upcoming: MyAppointment[];
  doctorAway: MyAppointment[];
  replaced: Replaced[];
  news: MyVisit[];
  followUps: FollowUp[];
  recent: MyVisit[];
  medicines: Course[];
  vitals: MyVisit | null;
}

export interface VisitBill extends Owned {
  id: string;
  code: string;
  visitDate: string;
  charges: {
    id: string;
    kind: string;
    serviceName: string;
    quantity: number;
    listPrice: number;
    discount: number;
    amount: number;
    status: 'UNPAID' | 'OWED' | 'PAID' | 'REFUNDED';
    refundDue: number | boolean;
  }[];
  receipts: {
    id: string;
    number: string;
    kind: string;
    method: 'CASH' | 'BANK_TRANSFER' | 'CARD' | 'INSURANCE';
    amount: number;
    createdAt: string;
  }[];
  paid: number;
  due: number;
  refunded: number;
  taxInvoices: { id: string; number: string; kind: string; status: string; day: string; amount: number }[];
}

export const DATA_REQUESTS = ['COPY', 'CORRECT', 'DELETE'] as const;
export type DataRequestKind = (typeof DATA_REQUESTS)[number];

export interface Consents {
  allowsReminders: boolean;
  /** How reminders come. SMS follows when Zalo cannot. */
  messageChannel: MessageChannel;
  allowsStatistics: boolean;
}

export interface MyAccount extends Consents {
  id: string;
  patientCode: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  phone: string | null;
  address: string | null;
  occupation: string | null;
  /** The last four digits. */
  nationalId: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelation: string | null;
  allergyStatus: AllergyStatus;
  allergyList: MyAllergy[];
  chronicConditions: string | null;
  familyHistory: string | null;
  bloodType: string | null;
  loginPhone: string | null;
  remindersSince: string | null;
  statisticsSince: string | null;
  requests: {
    id: string;
    number: string;
    kind: DataRequestKind;
    detail: string;
    receivedAt: string;
    dueOn: string;
    status: string;
    result: string | null;
  }[];
  openedBy: { id: string; action: string; createdAt: string; by: string | null; roles: string[] }[];
}
