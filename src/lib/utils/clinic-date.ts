export const CLINIC_TIMEZONE = 'Asia/Ho_Chi_Minh';

/** Calendar date at the clinic as `yyyy-MM-dd`, whatever the device time zone. */
export function getClinicDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
