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
