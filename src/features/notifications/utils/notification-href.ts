import { canOpenPage } from '@/lib/auth/staff-pages';
import type { User } from '@/types/user';
import type { InAppNotification } from '../api/notifications';

type Told = Pick<InAppNotification, 'code' | 'metadata'>;

/** Best first: whoever may not open one page gets the next. */
function targetsOf({ code, metadata = {} }: Told): string[] {
  const id = (name: string) => (typeof metadata?.[name] === 'string' ? (metadata[name] as string) : '');
  const visit = id('visitId');
  const withVisit = (path: string) => (visit ? `${path}?visit=${visit}` : path);

  switch (code) {
    case 'RESULT_CRITICAL':
    case 'RESULTS_READY_DOCTOR':
      return visit ? [`/staff/consult/${visit}`] : ['/staff/doctor'];
    case 'RESULT_ESCALATED':
      return visit ? [`/staff/record/${visit}`] : [];
    case 'MEDICINE_QUESTION':
      return ['/staff/doctor'];
    case 'PRESCRIPTION_NEW':
      return [withVisit('/staff/pharmacy'), withVisit('/staff/cashier')];
    case 'MEDICINE_ANSWERED':
      return [withVisit('/staff/pharmacy')];
    case 'DISCOUNT_APPROVED':
    case 'DISCOUNT_REFUSED':
      return [withVisit('/staff/cashier')];
    case 'PAYMENT_DUE':
    case 'DIRECT_SERVICES_TO_BILL':
      return ['/staff/cashier'];
    case 'DISCOUNT_REQUESTED':
      return ['/staff/overview'];
    case 'MEDICINE_RECALLED':
      return ['/staff/pharmacy'];
    case 'REQUEST_NEW':
    case 'REQUEST_TO_REVIEW':
      return ['/staff/requests'];
    case 'BOOKING_CREATED_DESK':
    case 'BOOKING_STATUS_DESK':
    case 'BOOKING_CANCELLED_DESK':
      return ['/staff/calendar'];
    case 'LEAVE_REQUESTED':
      return ['/staff/overview', '/staff/schedule'];
    case 'OFF_DAY_REQUESTED':
    case 'OFF_DAY_APPROVED':
    case 'OFF_DAY_REJECTED':
    case 'LEAVE_APPROVED':
    case 'LEAVE_REFUSED':
      return ['/staff/schedule'];
    case 'EMERGENCY_OPENED_LEAD':
      return ['/staff/review'];
    case 'DISEASE_DUE':
      return ['/staff/report'];
    case 'INCIDENT_SEVERE':
      return ['/staff/incidents'];
    default:
      return [];
  }
}

/** Where the work a notification is about gets done, or null when there is nothing to open. */
export function notificationHref(notification: Told, user: Pick<User, 'accountType' | 'permissions' | 'roles'>) {
  if (user.accountType !== 'STAFF') return null;
  return targetsOf(notification).find((href) => canOpenPage(user, href.split('?')[0])) ?? null;
}
