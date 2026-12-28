import {
  CalendarBlankIcon,
  CalendarPlusIcon,
  ChartBarIcon,
  ChartLineIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  CurrencyCircleDollarIcon,
  DoorIcon,
  EyeIcon,
  FileTextIcon,
  FirstAidIcon,
  FlaskIcon,
  FolderIcon,
  GearSixIcon,
  HouseIcon,
  IdentificationBadgeIcon,
  ListChecksIcon,
  PillIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  SyringeIcon,
  UserCircleIcon,
  UserIcon,
  UsersThreeIcon,
  type Icon,
} from '@phosphor-icons/react';
import { can, type Permission } from '@/lib/auth/permissions';
import type { User } from '@/types/user';

type Viewer = Pick<User, 'permissions' | 'roles'>;

export interface StaffPage {
  /** Also the translation key of the label: `staff.nav.<key>`. */
  key: string;
  href: string;
  /** Any one of these opens the page and everything below it. */
  needs: Permission[];
  /** Pages without an icon are not in the menu. */
  icon?: Icon;
  /** Leaves an allowed page out of the menu of somebody who has a better one. */
  inMenu?: (viewer: Viewer) => boolean;
}

const examines = (viewer: Viewer) => can(viewer, 'visit.examine');
const worksInLab = (viewer: Viewer) => viewer.roles.includes('TECHNICIAN');

/**
 * Every staff page, in menu order. A page is open to whoever has the
 * permission, not to a role, so two roles give one combined menu.
 */
export const STAFF_PAGES: readonly StaffPage[] = [
  // Doctor
  { key: 'examinations', href: '/doctor', needs: ['visit.examine'], icon: StethoscopeIcon },
  { key: 'myPatients', href: '/doctor/patients', needs: ['visit.examine'], icon: UserIcon },
  { key: 'emergency', href: '/staff/emergency', needs: ['emergency.open'], icon: FirstAidIcon },
  { key: 'mySchedule', href: '/doctor/schedule', needs: ['schedule.own'], icon: CalendarBlankIcon },
  { key: 'myReport', href: '/doctor/analytics', needs: ['report.own'], icon: ChartBarIcon },

  // Clinical lead
  { key: 'records', href: '/admin/patients', needs: ['emr.read.all'], icon: FileTextIcon },
  { key: 'emergencyReview', href: '/staff/emergency-review', needs: ['emergency.review'], icon: ShieldCheckIcon },
  { key: 'accessLog', href: '/staff/access-log', needs: ['audit.read'], icon: EyeIcon },

  // Front desk
  { key: 'frontDesk', href: '/receptionist', needs: ['appointment.manage'], icon: HouseIcon },
  { key: 'checkIn', href: '/receptionist/check-in', needs: ['visit.checkin'], icon: ClipboardTextIcon },
  { key: 'walkinBooking', href: '/receptionist/walkin-booking', needs: ['appointment.manage'], icon: CalendarPlusIcon },
  {
    key: 'queue',
    href: '/receptionist/queue',
    needs: ['queue.read'],
    icon: UsersThreeIcon,
    // Doctors have their own queue on the examination page
    inMenu: (viewer) => can(viewer, 'queue.manage') || !examines(viewer),
  },
  { key: 'patients', href: '/receptionist/patients', needs: ['appointment.manage'], icon: UserIcon },

  // Cashier
  { key: 'billing', href: '/receptionist/billing', needs: ['invoice.read'], icon: ReceiptIcon },
  { key: 'invoices', href: '/admin/invoices', needs: ['invoice.read'], icon: CurrencyCircleDollarIcon },
  {
    key: 'orders',
    href: '/receptionist/labs',
    needs: ['order.read'],
    icon: FlaskIcon,
    // Whoever writes results works from the worklist instead
    inMenu: (viewer) => !can(viewer, 'result.write'),
  },
  { key: 'deskReport', href: '/receptionist/reports', needs: ['report.frontdesk', 'report.cashdesk'], icon: ChartLineIcon },

  // Technician
  { key: 'labOverview', href: '/technician', needs: ['result.write'], icon: FlaskIcon, inMenu: worksInLab },
  { key: 'labWorklist', href: '/technician/lab-worklist', needs: ['result.write'], icon: ListChecksIcon, inMenu: worksInLab },
  { key: 'labHistory', href: '/technician/history', needs: ['result.write'], icon: ClockCounterClockwiseIcon, inMenu: worksInLab },

  // Owner
  { key: 'overview', href: '/admin', needs: ['report.revenue'], icon: HouseIcon },
  { key: 'staff', href: '/admin/users', needs: ['staff.manage'], icon: IdentificationBadgeIcon },
  { key: 'doctors', href: '/admin/doctors', needs: ['staff.manage'], icon: StethoscopeIcon },
  { key: 'services', href: '/admin/services', needs: ['catalog.edit'], icon: SyringeIcon },
  { key: 'services', href: '/admin/categories', needs: ['catalog.edit'] },
  { key: 'medicines', href: '/admin/medicines', needs: ['catalog.edit'], icon: PillIcon },
  { key: 'schedules', href: '/admin/schedules', needs: ['schedule.manage'], icon: CalendarBlankIcon },
  { key: 'rooms', href: '/admin/rooms', needs: ['catalog.edit'], icon: DoorIcon },
  { key: 'analytics', href: '/admin/analytics', needs: ['report.revenue'], icon: ChartBarIcon },
  { key: 'revenue', href: '/admin/revenue-report', needs: ['report.revenue'], icon: FolderIcon },
  { key: 'clinicSettings', href: '/admin/settings', needs: ['settings.edit'], icon: GearSixIcon },

  // Everybody
  { key: 'home', href: '/staff', needs: ['account.self'] },
  { key: 'notifications', href: '/staff/notifications', needs: ['account.self'] },
  { key: 'account', href: '/doctor/settings', needs: ['visit.examine'], icon: UserCircleIcon },
  { key: 'account', href: '/staff/account', needs: ['account.self'], icon: UserCircleIcon, inMenu: (viewer) => !examines(viewer) },
];

const isInside = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);

/** The page a path (without locale) belongs to: the longest one that contains it. */
export function findStaffPage(path: string): StaffPage | undefined {
  return STAFF_PAGES.filter((page) => isInside(path, page.href)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
}

/** Pages nobody listed stay closed. */
export function canOpenPage(viewer: Viewer, path: string): boolean {
  const page = findStaffPage(path);
  return page !== undefined && can(viewer, ...page.needs);
}

export type MenuPage = StaffPage & { icon: Icon };

export function menuFor(viewer: Viewer): MenuPage[] {
  return STAFF_PAGES.filter(
    (page): page is MenuPage =>
      page.icon !== undefined &&
      can(viewer, ...page.needs) &&
      (page.inMenu?.(viewer) ?? true),
  );
}

/** The first screen after signing in: the top of the person's own menu. */
export function staffHome(viewer: Viewer): string {
  const [first] = menuFor(viewer);
  return !first || first.key === 'account' ? '/staff' : first.href;
}
