'use client';

import React, { useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { InvoiceStatus } from '@/features/billing/api/billing';
import { BookingStatus } from '@/types';
import {
  CalendarCheckIcon,
  CheckCircleIcon,
  CreditCardIcon,
  ReceiptIcon,
  HourglassIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useBookings } from '@/features/booking/hooks/useBookings';
import { useMyInvoices } from '@/features/billing/hooks/useMyInvoices';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';

type ActivityItem = {
  id: string;
  type: 'booking' | 'invoice';
  date: Date;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
};

type BookingActivity = Pick<ActivityItem, 'icon' | 'iconBg' | 'iconColor'> & {
  titleKey: `activity.booking${'Confirmed' | 'Wait' | 'Completed' | 'Cancelled' | 'Missed'}`;
};

const ICON_CLASS = 'text-2xl';
const CONFIRMED: BookingActivity = {
  titleKey: 'activity.bookingConfirmed',
  icon: <CalendarCheckIcon weight="fill" className={ICON_CLASS} />,
  iconBg: 'bg-soft ',
  iconColor: 'text-primary',
};

/** Every other status is a confirmed visit that is under way. */
const BOOKING_ACTIVITY: Partial<Record<BookingStatus, BookingActivity>> = {
  [BookingStatus.PENDING]: {
    titleKey: 'activity.bookingWait',
    icon: <HourglassIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-warn-soft ',
    iconColor: 'text-warn',
  },
  [BookingStatus.COMPLETED]: {
    titleKey: 'activity.bookingCompleted',
    icon: <CheckCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-done-soft ',
    iconColor: 'text-done',
  },
  [BookingStatus.CANCELLED]: {
    titleKey: 'activity.bookingCancelled',
    icon: <XCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-muted ',
    iconColor: 'text-muted-foreground',
  },
  [BookingStatus.NO_SHOW]: {
    titleKey: 'activity.bookingMissed',
    icon: <XCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-muted ',
    iconColor: 'text-muted-foreground',
  },
};

export function RecentActivityList() {
  const formats = useFormat();
  const t = useTranslations('patientOverview');
  const doctorName = useDoctorName();

  const { bookings, isLoading: loadingBookings, fetchMyBookings } = useBookings();
  const { invoices, isLoading: loadingInvoices, fetchMyInvoices } = useMyInvoices();

  useEffect(() => {
    void fetchMyBookings();
    void fetchMyInvoices({ limit: 10 });
  }, [fetchMyBookings, fetchMyInvoices]);

  const activities = useMemo(() => {
    const bookingItems: ActivityItem[] = bookings.map((b) => {
      const { titleKey, ...look } = BOOKING_ACTIVITY[b.status] ?? CONFIRMED;
      return {
        id: `booking-${b.id}`,
        type: 'booking',
        date: new Date(b.updatedAt || b.createdAt),
        title: t(titleKey),
        description: t('activity.bookingDesc', {
          service: b.service?.name || t('defaults.serviceName'),
          doctor: doctorName(b.doctor?.fullName) || t('defaults.doctorName'),
        }),
        ...look,
      };
    });

    const invoiceItems: ActivityItem[] = invoices.map(inv => ({
      id: `invoice-${inv.id}`,
      type: 'invoice',
      date: new Date(inv.updatedAt || inv.createdAt),
      title: inv.status === InvoiceStatus.PAID ? t('activity.invoicePaid') : t('activity.invoiceIssued'),
      description: t('activity.invoiceDesc', { invoiceNumber: inv.invoiceNumber, amount: formats.money(inv.totalAmount) }),
      icon: inv.status === InvoiceStatus.PAID ? <CreditCardIcon weight="fill" className="text-2xl" /> : <ReceiptIcon weight="fill" className="text-2xl" />,
      iconBg: inv.status === InvoiceStatus.PAID ? 'bg-done-soft ' : 'bg-destructive-soft ',
      iconColor: inv.status === InvoiceStatus.PAID ? 'text-done' : 'text-destructive',
    }));

    return [...bookingItems, ...invoiceItems]
      .filter(item => !isNaN(item.date.getTime()))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
  }, [bookings, invoices, t, formats, doctorName]);

  const loading = loadingBookings || loadingInvoices;

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">{t('activity.title')}</h3>
        <Link href="/patient/history" className="text-primary text-sm font-semibold hover:underline cursor-pointer">{t('activity.seeAll')}</Link>
      </div>
      
      <div className="space-y-6">
        {loading ? (
          <div className="space-y-6">
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground font-medium">
            {t('activity.empty')}
          </div>
        ) : (
          activities.map((item) => (
            <div key={item.id} className="flex gap-4 group">
              <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${item.iconBg} ${item.iconColor} transition-transform `}>
                {item.icon}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground leading-tight mb-1">{item.title}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                <p className="text-xs font-medium text-muted-foreground mt-1.5 capitalize">
                  {formats.ago(item.date)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
