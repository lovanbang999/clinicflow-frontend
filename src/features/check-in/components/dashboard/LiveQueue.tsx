'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useTranslations } from 'next-intl';
import { MonitorPlayIcon, ArrowUpIcon } from '@phosphor-icons/react';
import { useReceptionistDashboard } from '@/features/check-in/hooks/useReceptionistDashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { BookingStatus } from '@/types';

export function LiveQueue() {
  const tTerm = useTranslations('ui.terms');
  const t = useTranslations('receptionistOverview.liveQueue');
  const doctorName = useDoctorName();
  const { queueRecords, loadingQueue, promoteQueue } = useReceptionistDashboard();

  return (
    <div className="lg:col-span-5 bg-card rounded-2xl border border-border shadow-sm p-6 flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MonitorPlayIcon className="text-destructive h-5 w-5" weight="fill" />
          <h3 className="font-bold text-foreground">{t('title', { count: queueRecords.length })}</h3>
        </div>
        <div className="flex items-center gap-1.5 bg-destructive-soft px-2 py-1 rounded-md">
           <span className="relative flex h-2 w-2">
             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
             <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
           </span>
           <span className="text-xs font-medium text-destructive">{t('liveLabel')}</span>
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
        {loadingQueue && queueRecords.length === 0 ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))
        ) : queueRecords.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-4">
               <MonitorPlayIcon className="text-muted-foreground h-10 w-10" />
            </div>
            <p className="text-muted-foreground text-sm font-medium">{t('empty')}</p>
          </div>
        ) : (
          queueRecords.map((record) => (
            <div 
              key={record.id} 
              className="flex items-center gap-4 p-4 border border-border rounded-xl hover:bg-surface transition-colors group"
            >
              <div 
                className={cn(
                  "w-12 h-12 rounded-xl font-bold flex flex-col items-center justify-center shrink-0 border transition-all",
                  record.booking.status === BookingStatus.IN_PROGRESS 
                    ? "bg-primary text-primary-foreground border-primary shadow-lg " 
                    : record.booking.status === BookingStatus.AWAITING_RESULTS
                    ? "bg-warn text-card border-warn shadow-lg "
                    : "bg-card text-foreground border-border"
                )}
              >
                <span className="text-lg leading-none">{record.queuePosition}</span>
                <span className="text-xs mt-0.5 opacity-80 font-medium">{tTerm('number')}</span>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-foreground truncate">{record.booking.patientProfile?.fullName}</p>
                  {record.isPreBooked && (
                     <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-medium">{t('preBooked')}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                   <p className="text-xs text-muted-foreground font-medium truncate">
                     {doctorName(record.booking.doctor?.fullName)}
                   </p>
                   <span className="w-1 h-1 bg-fill-strong rounded-full"></span>
                   <p className="text-xs text-muted-foreground font-bold truncate">
                     {t('waitMin', { min: record.estimatedWaitMinutes })}
                   </p>
                </div>
              </div>

              {record.booking.status !== BookingStatus.IN_PROGRESS && record.booking.status !== BookingStatus.AWAITING_RESULTS && (
                <button 
                  onClick={() => promoteQueue(record.bookingId)}
                  title={t('promoteBtn')}
                  className="w-10 h-10 bg-surface hover:bg-done-soft text-muted-foreground hover:text-done rounded-lg flex items-center justify-center transition-all cursor-pointer active:scale-95"
                >
                  <ArrowUpIcon size={18} />
                </button>
              )}
              
              {record.booking.status === BookingStatus.IN_PROGRESS && (
                 <div className="bg-soft text-primary px-2 py-1 rounded text-xs font-medium">
                   {t('inProgress')}
                 </div>
              )}

              {record.booking.status === BookingStatus.AWAITING_RESULTS && (
                 <div className="bg-warn-soft text-warn px-2 py-1 rounded text-xs font-medium text-center">
                   {t('awaitingResults')}
                 </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
