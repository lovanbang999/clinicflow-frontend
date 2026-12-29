'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { isValid } from 'date-fns';
import {
  CalendarBlankIcon,
  CheckIcon,
  XIcon,
  UserIcon,
  ChatTextIcon,
  ClockIcon,
  SpinnerIcon,
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { toast } from 'sonner';
import { OffDay } from '@/types';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface PendingOffDay extends OffDay {
  doctor: {
    id: string;
    fullName: string;
    email: string;
  };
}

export function AdminLeaveRequests() {
  const doctorName = useDoctorName();
  const formats = useFormat();
  const [requests, setRequests] = useState<PendingOffDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionInProgress, setActionInProgress] = useState(false);
  const t = useTranslations('adminSchedules.leaveRequests');

  const loadRequests = useCallback(async (showSilence = false) => {
    if (!showSilence) {
      setLoading(true);
    }
    try {
      const data = await schedulesApi.getPendingOffDays() as PendingOffDay[];
      setRequests(data || []);
    } catch {
      toast.error(t('toast.fetchError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const onApprove = async (id: string) => {
    setActionInProgress(true);
    try {
      await schedulesApi.approveOffDay(id);
      toast.success(t('toast.approveSuccess'));
      await loadRequests(true);
    } catch {
      toast.error(t('toast.approveError'));
    } finally {
      setActionInProgress(false);
    }
  };

  const onReject = async (id: string) => {
    setActionInProgress(true);
    try {
      await schedulesApi.rejectOffDay(id);
      toast.success(t('toast.rejectSuccess'));
      await loadRequests(true);
    } catch {
      toast.error(t('toast.rejectError'));
    } finally {
      setActionInProgress(false);
    }
  };

  return (
    <Card className="p-6 rounded-2xl border border-border shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-warn-soft text-warn border border-warn/25">
            <CalendarBlankIcon size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              {t('title')}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t('description')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs border-warn/25 bg-warn-soft text-warn font-semibold px-2 py-0.5">
          {t('pendingCount', { count: requests.length })}
        </Badge>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <SpinnerIcon size={32} className="animate-spin text-primary mb-3" />
          <span className="text-sm font-medium">{t('loading')}</span>
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border border-dashed border-border bg-surface/30">
          <CalendarBlankIcon size={40} className="text-muted-foreground mb-3" />
          <p className="text-sm font-bold text-muted-ink text-center">
            {t('empty.title')}
          </p>
          <p className="text-xs text-muted-foreground text-center mt-1">
            {t('empty.description')}
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {requests.map((req) => {
            const reqDate = new Date(req.date);
            const formattedDate = isValid(reqDate)
              ? formats.longDate(reqDate)
              : req.date;

            return (
              <div
                key={req.id}
                className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-surface/40 hover:bg-surface transition-all"
              >
                <div className="flex gap-3 items-start">
                  <div className="size-10 rounded-full bg-muted flex items-center justify-center border border-border text-muted-foreground font-bold shrink-0">
                    {req.doctor?.fullName ? req.doctor.fullName.charAt(0).toUpperCase() : <UserIcon size={20} />}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-foreground">
                        {t('doctorLabel', { name: doctorName(req.doctor?.fullName) || t('unknown') })}
                      </h4>
                      <span className="text-xs text-muted-foreground">({req.doctor?.email})</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-ink">
                      <ClockIcon size={14} className="text-primary" />
                      <span>{t('dateLabel')}:</span>
                      <span className="text-foreground">{formattedDate}</span>
                    </div>

                    {req.reason && (
                      <div className="flex items-start gap-1.5 text-xs text-muted-foreground max-w-md">
                        <ChatTextIcon size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                        <span className="italic break-words">&ldquo;{req.reason}&rdquo;</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end shrink-0">
                  <Button
                    size="sm"
                    disabled={actionInProgress}
                    onClick={() => onReject(req.id)}
                    className="h-8 px-3 rounded-lg border border-destructive/25 hover:bg-destructive-soft text-destructive font-semibold text-xs flex items-center gap-1 cursor-pointer bg-transparent shadow-none"
                  >
                    <XIcon size={14} />
                    {t('btn.reject')}
                  </Button>
                  <Button
                    size="sm"
                    disabled={actionInProgress}
                    onClick={() => onApprove(req.id)}
                    className="h-8 px-3 rounded-lg bg-done hover:bg-done/90 text-card font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <CheckIcon size={14} />
                    {t('btn.approve')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
