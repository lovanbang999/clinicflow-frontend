import type { User } from '@/types/user';

/** The same names as `src/common/permissions/permissions.ts` in the backend. */
export type Permission =
  | 'account.self'
  | 'care.self'
  | 'appointment.read'
  | 'appointment.manage'
  | 'visit.checkin'
  | 'visit.examine'
  | 'queue.read'
  | 'queue.manage'
  | 'patient.list'
  | 'patient.contact'
  | 'patient.edit'
  | 'patient.health.edit'
  | 'patient.export'
  | 'patient.merge'
  | 'emr.read'
  | 'emr.read.all'
  | 'emr.write'
  | 'emr.sign'
  | 'vitals.read'
  | 'vitals.write'
  | 'allergy.read'
  | 'order.read'
  | 'order.create'
  | 'result.read'
  | 'result.write'
  | 'prescription.read'
  | 'prescription.write'
  | 'prescription.dispense'
  | 'stock.manage'
  | 'procedure.do'
  | 'incident.report'
  | 'disease.report'
  | 'emergency.open'
  | 'emergency.review'
  | 'audit.read'
  | 'compliance.read'
  | 'privacy.manage'
  | 'invoice.read'
  | 'invoice.edit'
  | 'payment.collect'
  | 'cash.receive'
  | 'discount.approve'
  | 'catalog.edit'
  | 'staff.manage'
  | 'settings.edit'
  | 'schedule.read'
  | 'schedule.own'
  | 'schedule.manage'
  | 'timeoff.approve'
  | 'report.own'
  | 'report.frontdesk'
  | 'report.cashdesk'
  | 'report.revenue';

export const STAFF_ROLES = [
  'RECEPTIONIST',
  'CASHIER',
  'NURSE',
  'DOCTOR',
  'TECHNICIAN',
  'PHARMACIST',
  'CLINICAL_LEAD',
  'OWNER',
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

/** Roles that need a practising certificate, as the backend checks it. */
export const LICENSED_ROLES: readonly StaffRole[] = [
  'NURSE',
  'DOCTOR',
  'TECHNICIAN',
  'CLINICAL_LEAD',
];

type Holder = Pick<User, 'permissions'> | null | undefined;

/** Only for what the screen shows. The backend checks every request again. */
export function can(user: Holder, ...anyOf: Permission[]): boolean {
  return anyOf.some((permission) => user?.permissions?.includes(permission));
}
