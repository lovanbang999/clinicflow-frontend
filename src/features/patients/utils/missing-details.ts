import type { PatientRow } from '../api/patients-desk';

type Detail = 'nationalId' | 'address' | 'phone' | 'gender' | 'dateOfBirth' | 'guardian';

const BASICS = ['nationalId', 'address', 'phone', 'gender', 'dateOfBirth'] as const;

/** What the list can see is missing. */
export const missingBasics = (row: Partial<Pick<PatientRow, (typeof BASICS)[number]>>): Detail[] =>
  BASICS.filter((name) => !row[name]);

type Known = Partial<Pick<PatientRow, (typeof BASICS)[number]>> & {
  relatives?: { isGuardian?: boolean }[];
};

/** Everything that is missing, as keys of `patientDesk.missingFields`. */
export const missingDetails = (file: Known, isMinor: boolean): Detail[] => [
  ...missingBasics(file),
  ...(isMinor && !file.relatives?.some(({ isGuardian }) => isGuardian) ? (['guardian'] as const) : []),
];
