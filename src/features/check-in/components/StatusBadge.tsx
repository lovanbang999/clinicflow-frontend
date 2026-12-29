'use client';

import { useTranslations } from 'next-intl';
import { BookingStatus } from '@/types';

interface StatusBadgeProps {
  status: BookingStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const t = useTranslations('receptionistCheckIn.stats');

  switch (status) {
    case BookingStatus.PENDING:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warn-soft text-warn border border-warn/25">
          {t('pending')}
        </span>
      );
    case BookingStatus.CONFIRMED:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-soft text-primary border border-primary/25">
          {t('confirmed')}
        </span>
      );
    case BookingStatus.CHECKED_IN:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-lab-soft text-lab border border-lab/25">
          {t('checkedIn')}
        </span>
      );
    case BookingStatus.IN_PROGRESS:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-lab-soft text-lab border border-lab/25">
          {t('inProgress')}
        </span>
      );
    case BookingStatus.AWAITING_RESULTS:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warn-soft text-warn border border-warn/25">
          {t('awaitingResults')}
        </span>
      );
    case BookingStatus.COMPLETED:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-done-soft text-done border border-done/25">
          {t('completed')}
        </span>
      );
    case BookingStatus.CANCELLED:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-ink border border-border">
          {t('cancelled')}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-ink border border-border">
          {status === BookingStatus.NO_SHOW ? t('noShow') : status}
        </span>
      );
  }
}
