export const CLINIC_TIMEZONE = 'Asia/Ho_Chi_Minh';
const CLINIC_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Calendar date at the clinic as `yyyy-MM-dd`, whatever the device time zone. */
export function getClinicDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Another calendar date, counted in days: `yyyy-MM-dd` in and out. */
export const addClinicDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** A moment as `yyyy-MM-ddTHH:mm` at the clinic, as `DateTimeField` wants it. */
export const toClinicInput = (date: Date): string =>
  new Date(date.getTime() + CLINIC_OFFSET_MS).toISOString().slice(0, 16);

/** And back again. Vietnam has no summer time, so the offset never changes. */
export const toClinicInstant = (input: string): string =>
  new Date(Date.parse(`${input}:00Z`) - CLINIC_OFFSET_MS).toISOString();
