import {
  CalendarCheckIcon,
  CheckCircleIcon,
  ClockIcon,
  FileTextIcon,
  FlaskIcon,
  HeartbeatIcon,
  PillIcon,
  StethoscopeIcon,
  UserMinusIcon,
  WalletIcon,
  XCircleIcon,
  type Icon,
} from '@phosphor-icons/react';
import type { BadgeVariant } from '@/components/ui/badge';
import type { AppMessages } from '@/i18n/messages';

export type StatusTexts = AppMessages['domain']['status'];
export type StatusKind = keyof StatusTexts;
export type StatusLook = { tone: BadgeVariant; icon: Icon };

type StatusTable = { [K in StatusKind]: Record<keyof StatusTexts[K], StatusLook> };

const look = (tone: BadgeVariant, icon: Icon): StatusLook => ({ tone, icon });

/**
 * The only place that says how a status looks. The words are in
 * `domain.status.<kind>.<STATUS>`. A status in one place and not in the other
 * is a type error.
 */
export const STATUS: StatusTable = {
  booking: {
    PENDING: look('warn', ClockIcon),
    CONFIRMED: look('secondary', CalendarCheckIcon),
    CHECKED_IN: look('warn', ClockIcon),
    QUEUED: look('warn', ClockIcon),
    IN_PROGRESS: look('live', StethoscopeIcon),
    AWAITING_RESULTS: look('lab', FlaskIcon),
    COMPLETED: look('done', CheckCircleIcon),
    CANCELLED: look('secondary', XCircleIcon),
    NO_SHOW: look('secondary', UserMinusIcon),
  },
  visit: {
    PAYMENT: look('warn', WalletIcon),
    VITALS: look('warn', HeartbeatIcon),
    WAITING: look('warn', ClockIcon),
    IN_CONSULTATION: look('live', StethoscopeIcon),
    DIAGNOSTICS: look('lab', FlaskIcon),
    CONCLUSION: look('warn', FileTextIcon),
    PHARMACY: look('lab', PillIcon),
    DONE: look('done', CheckCircleIcon),
    LEFT: look('secondary', UserMinusIcon),
  },
  order: {
    PENDING: look('warn', WalletIcon),
    PAID: look('waiting', ClockIcon),
    IN_PROGRESS: look('live', FlaskIcon),
    COMPLETED: look('done', CheckCircleIcon),
    CANCELLED: look('secondary', XCircleIcon),
  },
  invoice: {
    DRAFT: look('secondary', FileTextIcon),
    OPEN: look('waiting', FileTextIcon),
    ISSUED: look('warn', WalletIcon),
    PAID: look('done', CheckCircleIcon),
    CANCELLED: look('secondary', XCircleIcon),
    REFUNDED: look('destructive', WalletIcon),
  },
  leave: {
    PENDING: look('warn', ClockIcon),
    APPROVED: look('done', CheckCircleIcon),
    REJECTED: look('destructive', XCircleIcon),
  },
};
