'use client';

import { useTranslations } from 'next-intl';
import { CalendarPlusIcon, UserCheckIcon } from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useReceptionistDashboard } from '@/features/check-in/hooks/useReceptionistDashboard';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { useDoctorName } from '@/hooks/useDoctorName';

export function UpcomingAppointments() {
  const doctorName = useDoctorName();
  const t = useTranslations('receptionistOverview.upcomingAppointments');
  const { upcomingBookings, loadingUpcoming, checkIn, isCheckingIn } = useReceptionistDashboard();

  return (
    <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarPlusIcon className="text-muted-foreground h-5 w-5" />
          <h3 className="font-bold text-foreground">{t('title')}</h3>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-surface/50">
              <th className="px-6 py-4 text-xs font-medium text-muted-foreground">{t('table.time')}</th>
              <th className="px-6 py-4 text-xs font-medium text-muted-foreground">{t('table.patient')}</th>
              <th className="px-6 py-4 text-xs font-medium text-muted-foreground">{t('table.service')}</th>
              <th className="px-6 py-4 text-xs font-medium text-muted-foreground">{t('table.doctor')}</th>
              <th className="px-6 py-4 text-xs font-medium text-muted-foreground">{t('table.status')}</th>
              <th className="px-6 py-4 text-right text-xs font-medium text-muted-foreground">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loadingUpcoming ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="px-6 py-4"><Skeleton className="h-6 w-full" /></td>
                </tr>
              ))
            ) : (!upcomingBookings || upcomingBookings.length === 0) ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground text-sm">
                  {t('noData')}
                </td>
              </tr>
            ) : (
              upcomingBookings.map((app) => (
                <tr key={app.id} className="hover:bg-surface/50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-bold text-foreground">{app.startTime || '--:--'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-foreground">{app.patientProfile?.fullName}</span>
                      <span className="text-xs text-muted-foreground font-medium">{app.patientProfile?.patientCode}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-muted-foreground">{app.service?.name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-muted-foreground font-medium">{doctorName(app.doctor?.fullName)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge kind="booking" status={app.status as never} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button
                      onClick={() => checkIn(app.id)}
                      disabled={isCheckingIn}
                      className="inline-flex items-center gap-1.5 bg-done-soft text-done hover:bg-done-soft px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <UserCheckIcon weight="fill" size={14} />
                      {t('checkIn')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
