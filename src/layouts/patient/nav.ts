import {
  CalendarBlankIcon,
  ClipboardTextIcon,
  HouseIcon,
  PillIcon,
  UserCircleIcon,
  type Icon,
} from '@phosphor-icons/react';
import type { AppMessages } from '@/i18n/messages';

interface PatientPage {
  /** The label is `portal.nav.<key>`: it must fit under an icon on a phone. */
  key: keyof AppMessages['portal']['nav'];
  href: string;
  icon: Icon;
  /** Pages that belong to this one but have an address of their own. */
  also?: readonly string[];
}

export const PATIENT_PAGES: readonly PatientPage[] = [
  { key: 'home', href: '/patient', icon: HouseIcon },
  {
    key: 'bookings',
    href: '/patient/bookings',
    icon: CalendarBlankIcon,
    also: ['/patient/book', '/patient/services'],
  },
  { key: 'records', href: '/patient/records', icon: ClipboardTextIcon, also: ['/patient/visits'] },
  { key: 'medicines', href: '/patient/meds', icon: PillIcon },
  { key: 'account', href: '/patient/account', icon: UserCircleIcon, also: ['/patient/invoices'] },
];

const isWithin = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** The home page only for its own address, the others for everything below them. */
export const isCurrentPage = (path: string, { href, also = [] }: Pick<PatientPage, 'href' | 'also'>) =>
  href === '/patient' ? path === href : [href, ...also].some((each) => isWithin(path, each));
