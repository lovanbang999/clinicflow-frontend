import type { MessageGroup } from './messages';

/** Groups the frame and the shared components of every page use. */
const BASE: MessageGroup[] = ['common', 'ui', 'domain', 'errors', 'validation'];

/**
 * The texts each part of the app sends to the browser. A page only downloads
 * the groups of its own part. `tests/unit/lib/message-scopes.test.ts` fails
 * when a component uses a group that is missing here.
 */
export const MESSAGE_SCOPES = {
  base: BASE,
  public: [...BASE, 'landing', 'doctors', 'services'],
  auth: [...BASE, 'auth', 'staff'],
  patient: [
    ...BASE,
    'auth',
    'booking',
    'chat',
    'emr',
    'patientOverview',
    'receptionistBilling',
  ],
  // The staff frame, which stays while people move between the parts below
  staff: [...BASE, 'auth', 'staff', 'emr', 'doctorPatients', 'receptionistSettings', 'care', 'patientDesk', 'reception', 'appointments', 'rota', 'cashier', 'vitalsDesk', 'doctorDesk', 'procedures', 'safety', 'dispensary', 'labDesk', 'consult', 'emrRecord'],
  admin: [
    ...BASE,
    'auth',
    'staff',
    'adminAnalytics',
    'adminCategories',
    'adminDoctors',
    'adminInvoices',
    'adminMedicines',
    'adminOverview',
    'adminPatients',
    'adminRevenueReport',
    'adminRooms',
    'adminSchedules',
    'adminServices',
    'adminSettings',
    'adminUsers',
    'doctorPatients',
    'emr',
    'receptionistBilling',
    'receptionistSettings',
  ],
  doctor: [
    ...BASE,
    'auth',
    'staff',
    'doctorPatients',
    'doctorSchedule',
    'doctorSettings',
    'doctorWorkspace',
    'emr',
  ],
  receptionist: [
    ...BASE,
    'auth',
    'staff',
    'adminAnalytics',
    'adminOverview',
    'doctorWorkspace',
    'receptionistBilling',
    'receptionistCheckIn',
    'receptionistLabs',
    'receptionistOverview',
    'receptionistPatients',
    'receptionistQueue',
    'receptionistReports',
    'receptionistWalkinBooking',
    'technicianWorklist',
  ],
  technician: [...BASE, 'auth', 'staff', 'adminAnalytics', 'emr', 'technicianWorklist'],
} satisfies Record<string, MessageGroup[]>;

export type MessageScope = keyof typeof MESSAGE_SCOPES;
