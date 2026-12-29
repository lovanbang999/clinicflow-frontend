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
import type { AppMessages } from '@/i18n/messages';
import { can, type Permission } from '@/lib/auth/permissions';
import type { User } from '@/types/user';

type Viewer = Pick<User, 'permissions' | 'roles'>;

/** Headings of the menu: `staff.groups.<group>`. */
export type PageGroup = 'counter' | 'clinical' | 'management' | 'personal';

export interface StaffPage {
  /** Also the translation key of the label: `staff.nav.<key>`. */
  key: keyof AppMessages['staff']['nav'];
  group: PageGroup;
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
  { key: 'examinations', group: 'clinical', href: '/doctor', needs: ['visit.examine'], icon: StethoscopeIcon },
  { key: 'myPatients', group: 'clinical', href: '/doctor/patients', needs: ['visit.examine'], icon: UserIcon },
  { key: 'emergency', group: 'clinical', href: '/staff/emergency', needs: ['emergency.open'], icon: FirstAidIcon },
  { key: 'mySchedule', group: 'clinical', href: '/doctor/schedule', needs: ['schedule.own'], icon: CalendarBlankIcon },
  { key: 'myReport', group: 'clinical', href: '/doctor/analytics', needs: ['report.own'], icon: ChartBarIcon },

  // Clinical lead
  { key: 'records', group: 'clinical', href: '/admin/patients', needs: ['emr.read.all'], icon: FileTextIcon },
  { key: 'emergencyReview', group: 'clinical', href: '/staff/emergency-review', needs: ['emergency.review'], icon: ShieldCheckIcon },
  { key: 'accessLog', group: 'clinical', href: '/staff/access-log', needs: ['audit.read'], icon: EyeIcon },

  // Front desk
  { key: 'frontDesk', group: 'counter', href: '/receptionist', needs: ['appointment.manage'], icon: HouseIcon },
  { key: 'checkIn', group: 'counter', href: '/receptionist/check-in', needs: ['visit.checkin'], icon: ClipboardTextIcon },
  { key: 'walkinBooking', group: 'counter', href: '/receptionist/walkin-booking', needs: ['appointment.manage'], icon: CalendarPlusIcon },
  {
    key: 'queue',
    group: 'counter',
    href: '/receptionist/queue',
    needs: ['queue.read'],
    icon: UsersThreeIcon,
    // Doctors have their own queue on the examination page
    inMenu: (viewer) => can(viewer, 'queue.manage') || !examines(viewer),
  },
  { key: 'patients', group: 'counter', href: '/receptionist/patients', needs: ['appointment.manage'], icon: UserIcon },

  // Cashier
  { key: 'billing', group: 'counter', href: '/receptionist/billing', needs: ['invoice.read'], icon: ReceiptIcon },
  { key: 'invoices', group: 'counter', href: '/admin/invoices', needs: ['invoice.read'], icon: CurrencyCircleDollarIcon },
  {
    key: 'orders',
    group: 'counter',
    href: '/receptionist/labs',
    needs: ['order.read'],
    icon: FlaskIcon,
    // Whoever writes results works from the worklist instead
    inMenu: (viewer) => !can(viewer, 'result.write'),
  },
  { key: 'deskReport', group: 'counter', href: '/receptionist/reports', needs: ['report.frontdesk', 'report.cashdesk'], icon: ChartLineIcon },

  // Technician
  { key: 'labOverview', group: 'clinical', href: '/technician', needs: ['result.write'], icon: FlaskIcon, inMenu: worksInLab },
  { key: 'labWorklist', group: 'clinical', href: '/technician/lab-worklist', needs: ['result.write'], icon: ListChecksIcon, inMenu: worksInLab },
  { key: 'labHistory', group: 'clinical', href: '/technician/history', needs: ['result.write'], icon: ClockCounterClockwiseIcon, inMenu: worksInLab },

  // Owner
  { key: 'overview', group: 'management', href: '/admin', needs: ['report.revenue'], icon: HouseIcon },
  { key: 'staff', group: 'management', href: '/admin/users', needs: ['staff.manage'], icon: IdentificationBadgeIcon },
  { key: 'doctors', group: 'management', href: '/admin/doctors', needs: ['staff.manage'], icon: StethoscopeIcon },
  { key: 'services', group: 'management', href: '/admin/services', needs: ['catalog.edit'], icon: SyringeIcon },
  { key: 'services', group: 'management', href: '/admin/categories', needs: ['catalog.edit'] },
  { key: 'medicines', group: 'management', href: '/admin/medicines', needs: ['catalog.edit'], icon: PillIcon },
  { key: 'schedules', group: 'management', href: '/admin/schedules', needs: ['schedule.manage'], icon: CalendarBlankIcon },
  { key: 'rooms', group: 'management', href: '/admin/rooms', needs: ['catalog.edit'], icon: DoorIcon },
  { key: 'analytics', group: 'management', href: '/admin/analytics', needs: ['report.revenue'], icon: ChartBarIcon },
  { key: 'revenue', group: 'management', href: '/admin/revenue-report', needs: ['report.revenue'], icon: FolderIcon },
  { key: 'clinicSettings', group: 'management', href: '/admin/settings', needs: ['settings.edit'], icon: GearSixIcon },

  // Everybody
  { key: 'home', group: 'personal', href: '/staff', needs: ['account.self'] },
  { key: 'notifications', group: 'personal', href: '/staff/notifications', needs: ['account.self'] },
  { key: 'account', group: 'personal', href: '/doctor/settings', needs: ['visit.examine'], icon: UserCircleIcon },
  { key: 'account', group: 'personal', href: '/staff/account', needs: ['account.self'], icon: UserCircleIcon, inMenu: (viewer) => !examines(viewer) },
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

/** The menu under its headings, each heading once. */
export function menuGroupsFor(viewer: Viewer): { group: PageGroup; pages: MenuPage[] }[] {
  const pages = menuFor(viewer);
  return [...new Set(pages.map((page) => page.group))].map((group) => ({
    group,
    pages: pages.filter((page) => page.group === group),
  }));
}

/** The first screen after signing in: the top of the person's own menu. */
export function staffHome(viewer: Viewer): string {
  const [first] = menuFor(viewer);
  return !first || first.key === 'account' ? '/staff' : first.href;
}
