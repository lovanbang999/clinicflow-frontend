import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type {
  AllergyStatus,
  DiscountReason,
  FlowConfig,
  PayMethod,
  TransferLetter,
  VisitDetail,
  Vitals,
} from '@/types';

export type { AllergyStatus } from '@/types';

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

export const TRANSFER_REASONS = ['BEYOND_CAPABILITY', 'TECHNICAL_LEVEL', 'PATIENT_REQUEST'] as const;
export type TransferReason = (typeof TRANSFER_REASONS)[number];
export const TRANSPORTS = ['AMBULANCE_115', 'RECEIVER_AMBULANCE', 'ON_OWN'] as const;

export const ORGANS = [
  'heart',
  'lungs',
  'abdomen',
  'kidneys',
  'nerves',
  'joints',
  'ent',
  'teeth',
  'eyes',
  'endocrine',
  'gynecology',
  'other',
] as const;
export type Organ = (typeof ORGANS)[number];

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

export const ADVISED_FIELDS = ['nationalId', 'address', 'medicalHistory', 'treatmentPlan', 'allergies'] as const;
export type AdvisedField = (typeof ADVISED_FIELDS)[number];

export interface Interaction {
  one: string;
  other: string;
  level: 'WARN' | 'BLOCK';
  effect: string;
}

export interface RecordGaps {
  required: RequiredField[];
  advised: AdvisedField[];
  interactions: Interaction[];
  /** Names of diseases that must be reported within 24 hours. */
  notifiable: { code: string; name: string }[];
}

export interface RecordInput {
  chiefComplaint?: string;
  illnessHistory?: string;
  medicalHistory?: string;
  familyHistory?: string;
  clinicalFindings?: string;
  organExam?: Record<string, string>;
  preliminaryDiagnosis?: string;
  diagnosisCode?: string;
  diagnosisName?: string;
  secondaryDiagnoses?: { code: string; name: string }[];
  treatmentPlan?: string;
  doctorNotes?: string;
  advice?: string;
  outcome?: VisitOutcome;
  retention?: 'ORDINARY' | 'ACCIDENT' | 'DEATH';
  /** Null takes the appointment back. */
  followUpDate?: string | null;
  followUpNote?: string;
  transferTo?: string;
  transferReason?: TransferReason | null;
  transferLetter?: TransferLetter;
  /** The version that was on the screen: two people never overwrite each other. */
  version?: number;
}

export interface OrderInput {
  serviceId: string;
  performedBy?: string;
  note?: string;
  sentOutTo?: string;
  expectedAt?: string;
  repeatReason?: string;
  radiationReason?: string;
}

export interface MedicineInput {
  /** From the catalogue. Only prescriptions of the old system lack it. */
  medicineId: string | undefined;
  medicineName: string;
  dosage: string;
  frequency: string;
  routeCode?: string;
  frequencyCode?: string;
  timingCode?: string;
  durationDays?: number;
  quantity: number;
  unit?: string;
  instructions?: string;
  allergyReason?: string;
  interactionReason?: string;
}

export interface PrescriptionInput {
  notes?: string;
  accompaniedBy?: string;
  items: MedicineInput[];
}

export interface OpenVisitInput {
  patientProfileId: string;
  doctorId: string;
  urgent?: boolean;
  pregnant?: boolean;
  /** Why the patient came. */
  patientNotes?: string;
  serviceIds?: string[];
}

export interface MoneyInput {
  chargeIds: string[];
  amount: number;
  method: PayMethod;
  cashGiven?: number;
  idempotencyKey: string;
  note?: string;
}

export interface WaitingDiscount {
  id: string;
  visitId: string;
  percent: number;
  reason: DiscountReason;
  note: string | null;
  createdAt: string;
  requestedBy: string;
  visitCode: string;
  patientName: string;
  patientCode: string;
  total: number;
}

export interface AccessLogEntry {
  id: string;
  action: string;
  createdAt: string;
  actor: { fullName: string; roles: string[] } | null;
}

export type DocumentKind = 'RECORD' | 'PRESCRIPTION' | 'SUMMARY' | 'TRANSFER';

const visit = (id: string) => `visits/${id}`;
const send = (method: 'post' | 'put' | 'patch', path: string, body: object = {}) =>
  dataOf<VisitDetail>(apiClient[method](path, body));

export const visitsApi = {
  flowConfig: () => dataOf<FlowConfig>(apiClient.get('visits/flow-config')),
  get: (id: string) => dataOf<VisitDetail>(apiClient.get(visit(id))),

  // At the desk
  open: (input: OpenVisitInput) => send('post', 'visits', input),
  setPriority: (id: string, input: { urgent?: boolean; pregnant?: boolean }) =>
    send('patch', `${visit(id)}/priority`, input),
  changeDoctor: (id: string, doctorId: string) => send('put', `${visit(id)}/doctor`, { doctorId }),
  leave: (id: string, reason: string) => send('post', `${visit(id)}/leave`, { reason }),
  refer: (id: string, input: { doctorId: string; back: boolean; question?: string }) =>
    send('post', `${visit(id)}/referrals`, input),
  cancelReferral: (id: string, doctorId: string) =>
    dataOf<VisitDetail>(apiClient.delete(`${visit(id)}/referrals/${doctorId}`)),

  // Vital signs and allergies
  saveVitals: (id: string, input: Vitals & { confirmed?: boolean }) =>
    send('put', `${visit(id)}/vitals`, input),
  allergies: (patientId: string) =>
    dataOf<PatientAllergies>(apiClient.get(`patients/${patientId}/allergies`)),
  saveAllergies: (patientId: string, dto: SaveAllergiesDto) =>
    dataOf<PatientAllergies>(apiClient.put(`patients/${patientId}/allergies`, dto)),

  // With the doctor
  /** `early`: before every result is in. */
  take: (id: string, early = false) => send('post', `${visit(id)}/take`, { early }),
  pause: (id: string) => send('post', `${visit(id)}/pause`),
  missedCall: (id: string) => send('post', `${visit(id)}/missed-call`),
  saveRecord: (id: string, input: RecordInput) => send('put', `${visit(id)}/record`, input),
  order: (id: string, items: OrderInput[]) => send('post', `${visit(id)}/orders`, { items }),
  declineOrder: (orderId: string, reason: string) =>
    send('post', `visits/orders/${orderId}/decline`, { reason }),
  seen: (orderId: string) => send('post', `visits/orders/${orderId}/seen`),
  savePart: (id: string, notes: string) => send('put', `${visit(id)}/part`, { notes }),
  finishPart: (id: string, notes: string) => send('post', `${visit(id)}/finish-part`, { notes }),
  savePrescription: (id: string, input: PrescriptionInput) =>
    send('put', `${visit(id)}/prescription`, input),
  replacePrescription: (id: string, input: PrescriptionInput & { reason: string }) =>
    send('post', `${visit(id)}/prescription/replace`, input),
  gaps: (id: string) => dataOf<RecordGaps>(apiClient.get(`${visit(id)}/missing`)),
  missing: async (id: string): Promise<RequiredField[]> => (await visitsApi.gaps(id)).required,
  /** Locks the record. Changes after this are addenda. */
  sign: (id: string, input: { emergencyTransfer?: boolean } = {}) =>
    send('post', `${visit(id)}/sign`, input),
  addAddendum: (id: string, input: { reason: string; content: string }) =>
    send('post', `${visit(id)}/addenda`, input),

  // Pharmacy
  medicineStep: (
    id: string,
    input: { status: 'READY' | 'DISPENSED' | 'ELSEWHERE'; identityChecked?: boolean },
  ) => send('patch', `${visit(id)}/medicine`, input),
  askAboutMedicine: (id: string, input: { medicineName: string; question: string }) =>
    send('post', `${visit(id)}/medicine-questions`, input),
  answerAboutMedicine: (id: string, questionId: string, answer: string) =>
    send('post', `${visit(id)}/medicine-questions/${questionId}/answer`, { answer }),

  // Money
  pay: (id: string, input: MoneyInput) =>
    dataOf<{ receiptId: string; visit: VisitDetail }>(apiClient.post(`${visit(id)}/receipts`, input)),
  refund: (id: string, input: MoneyInput) =>
    dataOf<{ receiptId: string; visit: VisitDetail }>(apiClient.post(`${visit(id)}/refunds`, input)),
  closeWithDebt: (id: string) => send('post', `${visit(id)}/close-with-debt`),
  discount: (id: string, input: { percent: number; reason: DiscountReason }) =>
    send('put', `${visit(id)}/discount`, input),
  askDiscount: (id: string, input: { percent: number; reason: DiscountReason; note?: string }) =>
    send('post', `${visit(id)}/discount-requests`, input),
  dropDiscount: (requestId: string) =>
    dataOf<VisitDetail>(apiClient.delete(`visits/discount-requests/${requestId}`)),
  waitingDiscounts: () =>
    dataOf<WaitingDiscount[]>(apiClient.get('visits/discount-requests/waiting')),
  decideDiscount: (requestId: string, approve: boolean) =>
    dataOf<unknown>(
      apiClient.post(`visits/discount-requests/${requestId}/${approve ? 'approve' : 'refuse'}`),
    ),

  // Paper
  receiptHtml: async (receiptId: string): Promise<string> =>
    (await apiClient.get(`visits/receipts/${receiptId}/print`, { responseType: 'text' })).data,
  /** `VIEW` to show it on screen. Only `PRINT` counts as a copy in the access log. */
  document: async (
    id: string,
    kind: DocumentKind,
    { prescriptionId, purpose }: { prescriptionId?: string; purpose: 'VIEW' | 'PRINT' },
  ): Promise<string> =>
    (
      await apiClient.get(`${visit(id)}/document`, {
        params: { kind, prescriptionId, purpose },
        responseType: 'text',
      })
    ).data,
  exportJson: (id: string) => dataOf<object>(apiClient.get(`${visit(id)}/export`)),
  accessLog: (id: string) => dataOf<AccessLogEntry[]>(apiClient.get(`${visit(id)}/access-log`)),
};
