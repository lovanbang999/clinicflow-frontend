'use client';

import {
  WarningCircleIcon,
  SpinnerIcon,
} from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { AffectedAppointment } from '@/features/schedules/api/schedules';
import { StatusBadge } from '@/components/clinic/StatusBadge';

interface PendingCreation {
  date: string;
  reason: string;
  affectedAppointments: AffectedAppointment[];
}

interface ConflictAppointmentsDialogProps {
  pendingCreation: PendingCreation | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSaving: boolean;
}

export function ConflictAppointmentsDialog({
  pendingCreation,
  onClose,
  onConfirm,
  isSaving,
}: ConflictAppointmentsDialogProps) {
  const t = useTranslations('doctorSchedule.offDays');

  return (
    <Dialog open={!!pendingCreation} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-2xl p-4 space-y-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <WarningCircleIcon size={22} />
            {t('affectedModal.title')}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-ink pt-1">
            {t.rich('affectedModal.description', {
              date: pendingCreation?.date || '',
              count: pendingCreation?.affectedAppointments?.length || 0,
              strong1: (chunks) => <strong>{chunks}</strong>,
              strong2: (chunks) => <strong className="text-destructive">{chunks}</strong>,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Appointment list */}
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {pendingCreation?.affectedAppointments?.map((appt) => (
              <div
                key={appt.id}
                className="flex items-center gap-3 rounded-xl border border-destructive/25 bg-destructive-soft px-3 py-2"
              >
                <WarningCircleIcon size={16} weight="fill" className="text-destructive shrink-0" />
                <div className="text-xs flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{appt.patientName}</p>
                  <p className="text-muted-foreground truncate">{appt.serviceName} · {appt.startTime}</p>
                </div>
                <StatusBadge kind="booking" status={appt.status as never} className="shrink-0" />
              </div>
            ))}
          </div>

          {/* Warning note */}
          <div className="flex items-start gap-2 rounded-xl bg-warn-soft border border-warn/25 p-3">
            <WarningCircleIcon size={16} weight="fill" className="text-warn shrink-0 mt-0.5" />
            <p className="text-xs text-warn">
              {t('affectedModal.footerNote')}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 flex-col sm:flex-row">
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-xl cursor-pointer border-border text-muted-ink"
          >
            {t('cancelModal.cancelBtn')}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isSaving}
            className="bg-destructive hover:bg-destructive/90 text-card rounded-xl cursor-pointer font-semibold gap-2"
          >
            {isSaving ? (
              <SpinnerIcon size={14} className="animate-spin" />
            ) : (
              <WarningCircleIcon size={16} />
            )}
            {t('affectedModal.understandBtn')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
