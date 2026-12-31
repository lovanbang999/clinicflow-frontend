import type { routing } from './routing';

/**
 * Every group of texts and its file under `messages/<locale>/`. Vietnamese is
 * the reference: its keys are the ones TypeScript accepts.
 */
export const MESSAGE_FILES = {
  common: 'common',
  ui: 'ui',
  domain: 'domain',
  errors: 'errors',
  validation: 'validation',
  site: 'site',
  legal: 'legal',
  auth: 'auth',
  doctorWorkspace: 'doctor/workspace',
  doctorPatients: 'doctor/patients',
  doctorSettings: 'doctor/settings',
  receptionistSettings: 'receptionist/settings',
  portal: 'patient/portal',
  portalBooking: 'patient/booking',
  portalRecords: 'patient/records',
  phoneLogin: 'phone-login',
  display: 'display',
  emr: 'emr/index',
  chat: 'chat',
  care: 'staff/care',
  patientDesk: 'staff/patient-desk',
  reception: 'staff/reception',
  appointments: 'staff/appointments',
  rota: 'staff/rota',
  cashier: 'staff/cashier',
  vitalsDesk: 'staff/vitals',
  doctorDesk: 'staff/doctor-desk',
  procedures: 'staff/procedures',
  safety: 'staff/safety',
  dispensary: 'staff/pharmacy',
  labDesk: 'staff/lab',
  consult: 'staff/consult',
  emrRecord: 'staff/record',
  overview: 'staff/overview',
  reports: 'staff/reports',
  team: 'staff/team',
  catalog: 'staff/catalog',
  clinic: 'staff/clinic',
  review: 'staff/review',
  diseases: 'staff/diseases',
  compliance: 'staff/compliance',
  connections: 'staff/connections',
  staff: 'staff',
} as const;

export type MessageGroup = keyof typeof MESSAGE_FILES;

export interface AppMessages {
  common: (typeof import('../../messages/vi/common.json'));
  ui: (typeof import('../../messages/vi/ui.json'));
  domain: (typeof import('../../messages/vi/domain.json'));
  errors: (typeof import('../../messages/vi/errors.json'));
  validation: (typeof import('../../messages/vi/validation.json'));
  site: (typeof import('../../messages/vi/site.json'));
  legal: (typeof import('../../messages/vi/legal.json'));
  auth: (typeof import('../../messages/vi/auth.json'));
  doctorWorkspace: (typeof import('../../messages/vi/doctor/workspace.json'));
  doctorPatients: (typeof import('../../messages/vi/doctor/patients.json'));
  doctorSettings: (typeof import('../../messages/vi/doctor/settings.json'));
  receptionistSettings: (typeof import('../../messages/vi/receptionist/settings.json'));
  portal: (typeof import('../../messages/vi/patient/portal.json'));
  portalBooking: (typeof import('../../messages/vi/patient/booking.json'));
  portalRecords: (typeof import('../../messages/vi/patient/records.json'));
  phoneLogin: (typeof import('../../messages/vi/phone-login.json'));
  display: (typeof import('../../messages/vi/display.json'));
  emr: (typeof import('../../messages/vi/emr/index.json'));
  chat: (typeof import('../../messages/vi/chat.json'));
  care: (typeof import('../../messages/vi/staff/care.json'));
  patientDesk: (typeof import('../../messages/vi/staff/patient-desk.json'));
  reception: (typeof import('../../messages/vi/staff/reception.json'));
  appointments: (typeof import('../../messages/vi/staff/appointments.json'));
  rota: (typeof import('../../messages/vi/staff/rota.json'));
  cashier: (typeof import('../../messages/vi/staff/cashier.json'));
  vitalsDesk: (typeof import('../../messages/vi/staff/vitals.json'));
  doctorDesk: (typeof import('../../messages/vi/staff/doctor-desk.json'));
  procedures: (typeof import('../../messages/vi/staff/procedures.json'));
  safety: (typeof import('../../messages/vi/staff/safety.json'));
  dispensary: (typeof import('../../messages/vi/staff/pharmacy.json'));
  labDesk: (typeof import('../../messages/vi/staff/lab.json'));
  consult: (typeof import('../../messages/vi/staff/consult.json'));
  emrRecord: (typeof import('../../messages/vi/staff/record.json'));
  overview: (typeof import('../../messages/vi/staff/overview.json'));
  reports: (typeof import('../../messages/vi/staff/reports.json'));
  team: (typeof import('../../messages/vi/staff/team.json'));
  catalog: (typeof import('../../messages/vi/staff/catalog.json'));
  clinic: (typeof import('../../messages/vi/staff/clinic.json'));
  review: (typeof import('../../messages/vi/staff/review.json'));
  diseases: (typeof import('../../messages/vi/staff/diseases.json'));
  compliance: (typeof import('../../messages/vi/staff/compliance.json'));
  connections: (typeof import('../../messages/vi/staff/connections.json'));
  staff: (typeof import('../../messages/vi/staff.json'));
}

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: AppMessages;
  }
}
