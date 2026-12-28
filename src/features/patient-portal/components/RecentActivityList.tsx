'use client';

import React, { useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { InvoiceStatus } from '@/features/billing/api/billing';
import { BookingStatus } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { vi, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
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
import { useLocaleCurrency } from '@/hooks/useLocaleCurrency';
import { useDoctorName } from '@/hooks/useDoctorName';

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

type BookingActivity = Pick<ActivityItem, 'icon' | 'iconBg' | 'iconColor'> & { titleKey: string };

const ICON_CLASS = 'text-2xl';
const CONFIRMED: BookingActivity = {
  titleKey: 'activity.bookingConfirmed',
  icon: <CalendarCheckIcon weight="fill" className={ICON_CLASS} />,
  iconBg: 'bg-blue-100 dark:bg-blue-500/20',
  iconColor: 'text-blue-500',
};

/** Every other status is a confirmed visit that is under way. */
const BOOKING_ACTIVITY: Partial<Record<BookingStatus, BookingActivity>> = {
  [BookingStatus.PENDING]: {
    titleKey: 'activity.bookingWait',
    icon: <HourglassIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-amber-100 dark:bg-amber-500/20',
    iconColor: 'text-amber-500',
  },
  [BookingStatus.COMPLETED]: {
    titleKey: 'activity.bookingCompleted',
    icon: <CheckCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-green-100 dark:bg-green-500/20',
    iconColor: 'text-green-600',
  },
  [BookingStatus.CANCELLED]: {
    titleKey: 'activity.bookingCancelled',
    icon: <XCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-slate-100 dark:bg-slate-500/20',
    iconColor: 'text-slate-500',
  },
  [BookingStatus.NO_SHOW]: {
    titleKey: 'activity.bookingMissed',
    icon: <XCircleIcon weight="fill" className={ICON_CLASS} />,
    iconBg: 'bg-slate-100 dark:bg-slate-500/20',
    iconColor: 'text-slate-500',
  },
};

export function RecentActivityList() {
  const t = useTranslations('patientOverview');
  const doctorName = useDoctorName();
  const locale = useLocale();
  const formatMoney = useLocaleCurrency();
  const dateLocale = locale === 'vi' ? vi : enUS;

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
      description: t('activity.invoiceDesc', { invoiceNumber: inv.invoiceNumber, amount: formatMoney(inv.totalAmount) }),
      icon: inv.status === InvoiceStatus.PAID ? <CreditCardIcon weight="fill" className="text-2xl" /> : <ReceiptIcon weight="fill" className="text-2xl" />,
      iconBg: inv.status === InvoiceStatus.PAID ? 'bg-green-100 dark:bg-green-500/20' : 'bg-red-100 dark:bg-red-500/20',
      iconColor: inv.status === InvoiceStatus.PAID ? 'text-green-600' : 'text-red-500',
    }));

    return [...bookingItems, ...invoiceItems]
      .filter(item => !isNaN(item.date.getTime()))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
  }, [bookings, invoices, t, formatMoney, doctorName]);

  const loading = loadingBookings || loadingInvoices;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">{t('activity.title')}</h3>
        <Link href="/patient/history" className="text-blue-500 text-sm font-semibold hover:underline cursor-pointer">{t('activity.seeAll')}</Link>
      </div>
      
      <div className="space-y-6">
        {loading ? (
          <div className="space-y-6">
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
            <div className="flex gap-4 items-center"><Skeleton className="w-10 h-10 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div></div>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400 font-medium">
            {t('activity.empty')}
          </div>
        ) : (
          activities.map((item) => (
            <div key={item.id} className="flex gap-4 group">
              <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${item.iconBg} ${item.iconColor} transition-transform group-hover:scale-110`}>
                {item.icon}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-900 dark:text-white leading-tight mb-1">{item.title}</p>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 line-clamp-2">{item.description}</p>
                <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1.5 capitalize">
                  {formatDistanceToNow(item.date, { addSuffix: true, locale: dateLocale })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
