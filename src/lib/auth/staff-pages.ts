import {
  CalendarBlankIcon,
  CalendarCheckIcon,
  CalendarDotsIcon,
  ChartBarIcon,
  DoorIcon,
  EyeIcon,
  FirstAidIcon,
  FlaskIcon,
  FolderIcon,
  FolderUserIcon,
  GearSixIcon,
  HeartbeatIcon,
  HouseIcon,
  IdentificationBadgeIcon,
  ListChecksIcon,
  PhoneIcon,
  PillIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  SyringeIcon,
  TagIcon,
  UserCircleIcon,
  UserIcon,
  WalletIcon,
  WarningIcon,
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
const isStationed = (viewer: Viewer) => !examines(viewer);
const worksInLab = (viewer: Viewer) => viewer.roles.includes('TECHNICIAN');

/**
 * Every staff page, in menu order. A page is open to whoever has the
 * permission, not to a role, so two roles give one combined menu.
 */
export const STAFF_PAGES: readonly StaffPage[] = [
  // Care. Doctors can help at every station, but only the queue is in their menu
  { key: 'doctorDesk', group: 'clinical', href: '/staff/doctor', needs: ['visit.examine'], icon: StethoscopeIcon },
  { key: 'consult', group: 'clinical', href: '/staff/consult', needs: ['visit.examine'] },
  { key: 'record', group: 'clinical', href: '/staff/record', needs: ['emr.read'] },
  { key: 'myPatients', group: 'clinical', href: '/doctor/patients', needs: ['visit.examine'], icon: UserIcon },
  { key: 'vitals', group: 'clinical', href: '/staff/vitals', needs: ['vitals.write'], icon: HeartbeatIcon, inMenu: isStationed },
  { key: 'procedures', group: 'clinical', href: '/staff/procedures', needs: ['procedure.do'], icon: SyringeIcon, inMenu: isStationed },
  { key: 'lab', group: 'clinical', href: '/staff/lab', needs: ['result.write'], icon: FlaskIcon, inMenu: worksInLab },
  { key: 'pharmacy', group: 'clinical', href: '/staff/pharmacy', needs: ['prescription.dispense'], icon: PillIcon },
  { key: 'emergency', group: 'clinical', href: '/staff/emergency', needs: ['emergency.open'], icon: FirstAidIcon },
  { key: 'myReport', group: 'clinical', href: '/doctor/analytics', needs: ['report.own'], icon: ChartBarIcon },

  // Clinical lead
  { key: 'emergencyReview', group: 'clinical', href: '/staff/emergency-review', needs: ['emergency.review'], icon: ShieldCheckIcon },
  { key: 'accessLog', group: 'clinical', href: '/staff/access-log', needs: ['audit.read'], icon: EyeIcon },
  {
    key: 'incidents',
    group: 'clinical',
    href: '/staff/incidents',
    needs: ['incident.report'],
    icon: WarningIcon,
    // Everybody reports from the account menu. The clinical lead works through the list
    inMenu: (viewer) => can(viewer, 'emergency.review'),
  },

  // Owner
  { key: 'overview', group: 'management', href: '/admin', needs: ['report.revenue'], icon: HouseIcon },
  { key: 'approvals', group: 'management', href: '/staff/approvals', needs: ['discount.approve'], icon: SealCheckIcon },
  { key: 'staff', group: 'management', href: '/admin/users', needs: ['staff.manage'], icon: IdentificationBadgeIcon },
  { key: 'doctors', group: 'management', href: '/admin/doctors', needs: ['staff.manage'], icon: StethoscopeIcon },
  { key: 'services', group: 'management', href: '/admin/services', needs: ['catalog.edit'], icon: TagIcon },
  { key: 'services', group: 'management', href: '/admin/categories', needs: ['catalog.edit'] },
  { key: 'medicines', group: 'management', href: '/admin/medicines', needs: ['catalog.edit'], icon: PillIcon },
  { key: 'rooms', group: 'management', href: '/admin/rooms', needs: ['catalog.edit'], icon: DoorIcon },
  { key: 'analytics', group: 'management', href: '/admin/analytics', needs: ['report.revenue'], icon: ChartBarIcon },
  { key: 'revenue', group: 'management', href: '/admin/revenue-report', needs: ['report.revenue'], icon: FolderIcon },
  { key: 'clinicSettings', group: 'management', href: '/admin/settings', needs: ['settings.edit'], icon: GearSixIcon },

  // Counter
  { key: 'reception', group: 'counter', href: '/staff/reception', needs: ['visit.checkin'], icon: ListChecksIcon },
  {
    key: 'requests',
    group: 'counter',
    href: '/staff/requests',
    needs: ['appointment.manage', 'visit.examine'],
    icon: CalendarCheckIcon,
    // Doctors come here from their queue, when a request waits for their answer
    inMenu: (viewer) => can(viewer, 'appointment.manage'),
  },
  { key: 'calendar', group: 'counter', href: '/staff/calendar', needs: ['appointment.manage', 'visit.examine'], icon: CalendarDotsIcon },
  { key: 'calls', group: 'counter', href: '/staff/calls', needs: ['appointment.manage'], icon: PhoneIcon },
  {
    key: 'doctorSchedules',
    group: 'counter',
    href: '/staff/schedule',
    needs: ['appointment.manage', 'schedule.own', 'schedule.manage'],
    icon: CalendarBlankIcon,
  },
  { key: 'cashier', group: 'counter', href: '/staff/cashier', needs: ['payment.collect'], icon: WalletIcon },
  { key: 'patients', group: 'counter', href: '/staff/patients', needs: ['patient.list'], icon: FolderUserIcon },

  // Everybody
  { key: 'home', group: 'personal', href: '/staff', needs: ['account.self'] },
  { key: 'notifications', group: 'personal', href: '/staff/notifications', needs: ['account.self'] },
  { key: 'account', group: 'personal', href: '/doctor/settings', needs: ['visit.examine'], icon: UserCircleIcon },
  { key: 'account', group: 'personal', href: '/staff/account', needs: ['account.self'], icon: UserCircleIcon, inMenu: isStationed },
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
