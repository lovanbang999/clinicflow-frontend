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
  public: [...BASE, 'site'],
  auth: [...BASE, 'auth', 'phoneLogin', 'staff'],
  display: [...BASE, 'display'],
  patient: [
    ...BASE,
    'auth',
    'chat',
    'phoneLogin',
    'portal',
    'portalBooking',
    'portalRecords',
    'emr',
  ],
  staff: [...BASE, 'auth', 'staff', 'emr', 'doctorPatients', 'doctorSettings', 'doctorWorkspace', 'receptionistSettings', 'care', 'patientDesk', 'reception', 'appointments', 'rota', 'cashier', 'vitalsDesk', 'doctorDesk', 'procedures', 'safety', 'dispensary', 'labDesk', 'consult', 'emrRecord', 'overview', 'reports', 'team', 'catalog', 'clinic', 'review', 'diseases', 'compliance', 'connections'],
  dev: [...BASE, 'connections'],
} satisfies Record<string, MessageGroup[]>;

export type MessageScope = keyof typeof MESSAGE_SCOPES;
