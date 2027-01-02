import type { Station } from '@/components/clinic/StationTile';
import type { StatusTexts } from '@/components/clinic/status';
import type { VisitTrackStep } from '@/components/clinic/VisitTrack';
import type { BoardVisit, VisitDetail } from '@/types';

type StepOf = Pick<BoardVisit, 'status' | 'station' | 'owes' | 'medicineStep'>;

/** Before the doctor: nothing starts while the consultation is not paid. */
const isAtStart = ({ station }: StepOf) => station === 'WAITING_VITALS' || station === 'WAITING_DOCTOR';

export const isHere = ({ status }: Pick<BoardVisit, 'status'>) => status === 'OPEN' || status === 'CLINICALLY_FINISHED';

const needsMedicine = ({ medicineStep }: StepOf) => medicineStep === 'WAITING' || medicineStep === 'READY';

/** The one word that says where a visit is, for the badge `domain.status.visit.*`. */
export function visitStep(visit: StepOf): keyof StatusTexts['visit'] {
  if (visit.status === 'LEFT_EARLY') return 'LEFT';
  if (visit.status === 'CLOSED') return 'DONE';
  if (visit.owes && isAtStart(visit)) return 'PAYMENT';
  switch (visit.station) {
    case 'WAITING_VITALS':
      return 'VITALS';
    case 'WAITING_DOCTOR':
      return 'WAITING';
    case 'WITH_DOCTOR':
      return 'IN_CONSULTATION';
    case 'DIAGNOSTICS':
      return visit.owes ? 'DUE' : 'DIAGNOSTICS';
    case 'AWAITING_CONCLUSION':
      return 'CONCLUSION';
    default:
      if (visit.owes) return 'DUE';
      return needsMedicine(visit) ? 'PHARMACY' : 'DONE';
  }
}

/** Where the patient has to go now. Null once there is nothing left to do. */
export function stationOf(visit: StepOf): Station | null {
  switch (isHere(visit) ? visitStep(visit) : 'DONE') {
    case 'PAYMENT':
    case 'DUE':
      return 'CASHIER';
    case 'VITALS':
      return 'VITALS';
    case 'WAITING':
    case 'IN_CONSULTATION':
    case 'CONCLUSION':
      return 'DOCTOR';
    case 'DIAGNOSTICS':
      return 'LAB';
    case 'PHARMACY':
      return 'PHARMACY';
    default:
      return null;
  }
}

const TRACK_STEP: Record<Exclude<ReturnType<typeof visitStep>, 'DONE' | 'LEFT'>, VisitTrackStep> = {
  PAYMENT: 'PAYMENT',
  VITALS: 'VITALS',
  WAITING: 'CONSULTATION',
  IN_CONSULTATION: 'CONSULTATION',
  DUE: 'DIAGNOSTICS',
  DIAGNOSTICS: 'DIAGNOSTICS',
  CONCLUSION: 'CONCLUSION',
  PHARMACY: 'PHARMACY',
};

/** The steps of this visit and the one it is at, for VisitTrack. */
export function trackOf(visit: StepOf & Pick<BoardVisit, 'orders'>): {
  steps: VisitTrackStep[];
  current: VisitTrackStep | null;
} {
  const steps: VisitTrackStep[] = [
    'CHECK_IN',
    'PAYMENT',
    'VITALS',
    'CONSULTATION',
    ...(visit.orders.some(({ progress }) => progress !== 'NOT_DONE') ? (['DIAGNOSTICS'] as const) : []),
    'CONCLUSION',
    ...(visit.medicineStep ? (['PHARMACY'] as const) : []),
  ];
  const step = visitStep(visit);
  if (step === 'DONE' || step === 'LEFT') return { steps, current: null };
  const current = TRACK_STEP[step];
  return { steps, current: steps.includes(current) ? current : 'CONCLUSION' };
}

/** Ordered and paid for in advance, but the patient has gone. */
export const canStillLeave = ({ status }: Pick<BoardVisit, 'status'>) => status === 'OPEN';

/** The same two facts the boards get from the backend, from a whole visit. */
export const stepFacts = ({ charges, medicalRecord }: VisitDetail): Pick<StepOf, 'owes' | 'medicineStep'> => ({
  owes: charges.some(({ status }) => status === 'UNPAID' || status === 'OWED'),
  medicineStep: medicalRecord?.prescription?.signedAt ? medicalRecord.prescription.dispenseStatus : null,
});
