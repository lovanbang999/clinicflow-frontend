import {
  CalendarBlankIcon,
  CalendarPlusIcon,
  ClockCounterClockwiseIcon,
  HouseIcon,
  ReceiptIcon,
  type Icon,
} from '@phosphor-icons/react';
import type { AppMessages } from '@/i18n/messages';

interface PatientPage {
  /** The label is `patientOverview.short.<key>`: it must fit under an icon on a phone. */
  key: keyof AppMessages['patientOverview']['short'];
  href: string;
  icon: Icon;
}

export const PATIENT_PAGES: readonly PatientPage[] = [
  { key: 'home', href: '/patient', icon: HouseIcon },
  { key: 'book', href: '/patient/book', icon: CalendarPlusIcon },
  { key: 'bookings', href: '/patient/my-bookings', icon: CalendarBlankIcon },
  { key: 'history', href: '/patient/history', icon: ClockCounterClockwiseIcon },
  { key: 'invoices', href: '/patient/invoices', icon: ReceiptIcon },
];

/** The overview only for its own address, the others for everything below them. */
export const isCurrentPage = (path: string, href: string) =>
  path === href || (href !== '/patient' && path.startsWith(`${href}/`));
