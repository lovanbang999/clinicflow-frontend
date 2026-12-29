'use client';

import { BookingStatus } from '@/types';
import { useTranslations } from 'next-intl';

interface BookingStatusBadgeProps {
  status: BookingStatus;
}

const STATUS_STYLE = {
  [BookingStatus.PENDING]:          { labelKey: 'pending',         className: 'text-warn bg-warn-soft' },
  [BookingStatus.CONFIRMED]:        { labelKey: 'confirmed',        className: 'text-done bg-done-soft' },
  [BookingStatus.CHECKED_IN]:       { labelKey: 'checkedIn',        className: 'text-lab bg-lab-soft' },
  [BookingStatus.IN_PROGRESS]:      { labelKey: 'inProgress',       className: 'text-lab bg-lab-soft' },
  [BookingStatus.AWAITING_RESULTS]: { labelKey: 'awaitingResults', className: 'text-warn bg-warn-soft' },
  [BookingStatus.COMPLETED]:        { labelKey: 'completed',        className: 'text-muted-foreground bg-muted' },
  [BookingStatus.CANCELLED]:        { labelKey: 'cancelled',        className: 'text-destructive bg-destructive-soft' },
  [BookingStatus.QUEUED]:           { labelKey: 'queued',           className: 'text-primary bg-soft' },
  [BookingStatus.NO_SHOW]:          { labelKey: 'noShow',           className: 'text-muted-foreground bg-muted' },
} as const satisfies Record<BookingStatus, { labelKey: string; className: string }>;

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  const t = useTranslations('booking');
  const style = STATUS_STYLE[status];
  if (!style) return null;

  return (
    <span className={`inline-block text-xs font-bold tracking-widest uppercase px-2 py-0.5 rounded ${style.className}`}>
      {t(style.labelKey)}
    </span>
  );
}
