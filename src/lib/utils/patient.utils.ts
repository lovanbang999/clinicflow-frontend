import { getClinicDateString } from './clinic-date';

/**
 * Patient utility functions — shared across printable and display components.
 * Centralizes age/gender calculations to prevent DRY violations.
 */

/** Completed years since the date of birth, or null when it was not recorded. */
export function calcAge(dateOfBirth?: string | Date | null, now = new Date()): number | null {
  if (!dateOfBirth) return null;
  const birth = new Date(dateOfBirth);
  if (isNaN(birth.getTime())) return null;

  const birthdayToCome =
    now.getMonth() < birth.getUTCMonth() ||
    (now.getMonth() === birth.getUTCMonth() && now.getDate() < birth.getUTCDate());
  return now.getFullYear() - birth.getUTCFullYear() - (birthdayToCome ? 1 : 0);
}

/**
 * Format patient gender string using translation keys.
 * Accepts a translation function and returns the localized gender label.
 */
export function formatGender(
  gender?: string,
  labels?: { male: string; female: string; other: string },
): string {
  const { male = 'Male', female = 'Female', other = 'Other' } = labels ?? {};
  if (gender === 'MALE') return male;
  if (gender === 'FEMALE') return female;
  if (gender === 'OTHER') return other;
  return '--';
}

/**
 * Format patient code with a prefix for display.
 * Returns '--' if patientCode is not provided.
 */
export function formatPatientCode(patientCode?: string): string {
  return patientCode ?? '--';
}

const MONTHS_UNTIL = 72;

/** Age in years, or in months below 72 months, where doses depend on it. */
export function ageOf(
  dateOfBirth?: string | null,
  now = new Date(),
): { unit: 'years' | 'months'; count: number } | null {
  if (!dateOfBirth) return null;
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return null;
  const [year, month, day] = getClinicDateString(now).split('-').map(Number);
  const months =
    (year - birth.getUTCFullYear()) * 12 +
    (month - 1 - birth.getUTCMonth()) -
    (day < birth.getUTCDate() ? 1 : 0);
  if (months < 0) return null;
  return months < MONTHS_UNTIL
    ? { unit: 'months', count: months }
    : { unit: 'years', count: Math.floor(months / 12) };
}
