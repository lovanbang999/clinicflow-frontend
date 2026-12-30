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
  landing: 'landing',
  auth: 'auth',
  doctors: 'doctors',
  booking: 'booking',
  services: 'services',
  adminLayout: 'admin/layout',
  adminOverview: 'admin/overview',
  adminUsers: 'admin/users',
  adminDoctors: 'admin/doctors',
  adminPatients: 'admin/patients',
  adminCategories: 'admin/categories',
  adminServices: 'admin/services',
  adminSchedules: 'admin/schedules',
  adminInvoices: 'admin/invoices',
  adminAnalytics: 'admin/analytics',
  adminSettings: 'admin/settings',
  adminRooms: 'admin/rooms',
  adminRevenueReport: 'admin/revenue-report',
  adminMedicines: 'admin/medicines',
  doctorLayout: 'doctor/layout',
  doctorWorkspace: 'doctor/workspace',
  doctorPatients: 'doctor/patients',
  doctorSchedule: 'doctor/schedule',
  doctorSettings: 'doctor/settings',
  receptionistOverview: 'receptionist/overview',
  receptionistCheckIn: 'receptionist/check-in',
  receptionistQueue: 'receptionist/queue',
  receptionistPatients: 'receptionist/patients',
  receptionistWalkinBooking: 'receptionist/walkin-booking',
  receptionistBilling: 'receptionist/billing',
  receptionistLabs: 'receptionist/labs',
  receptionistReports: 'receptionist/reports',
  receptionistSettings: 'receptionist/settings',
  patientOverview: 'patient/overview',
  emr: 'emr/index',
  technicianWorklist: 'technician/worklist',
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
  staff: 'staff',
} as const;

export type MessageGroup = keyof typeof MESSAGE_FILES;

export interface AppMessages {
  common: (typeof import('../../messages/vi/common.json'));
  ui: (typeof import('../../messages/vi/ui.json'));
  domain: (typeof import('../../messages/vi/domain.json'));
  errors: (typeof import('../../messages/vi/errors.json'));
  validation: (typeof import('../../messages/vi/validation.json'));
  landing: (typeof import('../../messages/vi/landing.json'));
  auth: (typeof import('../../messages/vi/auth.json'));
  doctors: (typeof import('../../messages/vi/doctors.json'));
  booking: (typeof import('../../messages/vi/booking.json'));
  services: (typeof import('../../messages/vi/services.json'));
  adminLayout: (typeof import('../../messages/vi/admin/layout.json'));
  adminOverview: (typeof import('../../messages/vi/admin/overview.json'));
  adminUsers: (typeof import('../../messages/vi/admin/users.json'));
  adminDoctors: (typeof import('../../messages/vi/admin/doctors.json'));
  adminPatients: (typeof import('../../messages/vi/admin/patients.json'));
  adminCategories: (typeof import('../../messages/vi/admin/categories.json'));
  adminServices: (typeof import('../../messages/vi/admin/services.json'));
  adminSchedules: (typeof import('../../messages/vi/admin/schedules.json'));
  adminInvoices: (typeof import('../../messages/vi/admin/invoices.json'));
  adminAnalytics: (typeof import('../../messages/vi/admin/analytics.json'));
  adminSettings: (typeof import('../../messages/vi/admin/settings.json'));
  adminRooms: (typeof import('../../messages/vi/admin/rooms.json'));
  adminRevenueReport: (typeof import('../../messages/vi/admin/revenue-report.json'));
  adminMedicines: (typeof import('../../messages/vi/admin/medicines.json'));
  doctorLayout: (typeof import('../../messages/vi/doctor/layout.json'));
  doctorWorkspace: (typeof import('../../messages/vi/doctor/workspace.json'));
  doctorPatients: (typeof import('../../messages/vi/doctor/patients.json'));
  doctorSchedule: (typeof import('../../messages/vi/doctor/schedule.json'));
  doctorSettings: (typeof import('../../messages/vi/doctor/settings.json'));
  receptionistOverview: (typeof import('../../messages/vi/receptionist/overview.json'));
  receptionistCheckIn: (typeof import('../../messages/vi/receptionist/check-in.json'));
  receptionistQueue: (typeof import('../../messages/vi/receptionist/queue.json'));
  receptionistPatients: (typeof import('../../messages/vi/receptionist/patients.json'));
  receptionistWalkinBooking: (typeof import('../../messages/vi/receptionist/walkin-booking.json'));
  receptionistBilling: (typeof import('../../messages/vi/receptionist/billing.json'));
  receptionistLabs: (typeof import('../../messages/vi/receptionist/labs.json'));
  receptionistReports: (typeof import('../../messages/vi/receptionist/reports.json'));
  receptionistSettings: (typeof import('../../messages/vi/receptionist/settings.json'));
  patientOverview: (typeof import('../../messages/vi/patient/overview.json'));
  emr: (typeof import('../../messages/vi/emr/index.json'));
  technicianWorklist: (typeof import('../../messages/vi/technician/worklist.json'));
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
  staff: (typeof import('../../messages/vi/staff.json'));
}

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: AppMessages;
  }
}
