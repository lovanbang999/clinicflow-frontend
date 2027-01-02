import official from '../../../../messages/vi/domain.json';

const { route, frequency, timing } = official.prescription;

export type RouteCode = keyof typeof route;
export type FrequencyCode = keyof typeof frequency;
export type TimingCode = keyof typeof timing;

export const ROUTES = Object.keys(route) as RouteCode[];
export const FREQUENCIES = Object.keys(frequency) as FrequencyCode[];
export const TIMINGS = Object.keys(timing) as TimingCode[];

/** How a medicine is taken: chosen from a list, or typed when the list does not fit. */
export interface MedicineUse {
  dosage: string;
  /** The words of `frequencyCode` in Vietnamese, or what the doctor typed. */
  frequency: string;
  routeCode?: string | null;
  frequencyCode?: string | null;
  timingCode?: string | null;
}

/** The record is kept in Vietnamese, whatever language the doctor works in. */
export const officialFrequency = (code: FrequencyCode): string => frequency[code];
