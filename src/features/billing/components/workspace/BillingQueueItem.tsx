'use client';

import { WorkspaceQueueItem } from '@/features/billing/api/billing';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  UserIcon, 
  StethoscopeIcon, 
  ClockIcon,
  CheckCircleIcon,
  CircleIcon,
} from '@phosphor-icons/react';

import { useTranslations } from 'next-intl';
import { useDoctorName } from '@/hooks/useDoctorName';
import { hasPaymentDue } from '@/features/billing/utils/payment-due';
import { useFormat } from '@/hooks/useFormat';

interface BillingQueueItemProps {
  item: WorkspaceQueueItem;
  isSelected: boolean;
  onClick: () => void;
}

export function BillingQueueItem({ item, isSelected, onClick }: BillingQueueItemProps) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling');
  const doctorName = useDoctorName();
  const mustPay = hasPaymentDue(item);
  const isPaid = !mustPay && item.totalAmount > 0;


  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative p-4 rounded-2xl border transition-all cursor-pointer mb-3",
        isSelected 
          ? "bg-card border-primary shadow-md ring-1 ring-primary/25" 
          : "bg-surface/50 border-border hover:bg-card hover:border-border hover:shadow-sm"
      )}
    >
      {/* Urgent indicator dot */}
      {item.isUrgent && (
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-destructive animate-pulse" />
      )}

      <div className="flex items-start gap-3">
        {/* Avatar/Icon area */}
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
          isSelected ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground group-hover:text-muted-ink"
        )}>
          <UserIcon size={20} weight={isSelected ? 'fill' : 'regular'} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className="font-bold text-foreground truncate pr-4 text-sm leading-tight">
              {item.patientName}
            </h4>
            <span className="text-xs font-mono text-muted-foreground font-medium">
              {item.bookingCode}
            </span>
          </div>

          <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
            <StethoscopeIcon size={14} />
            <span className="truncate">{doctorName(item.doctorName)}</span>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            {/* Step Badge */}
            <Badge 
              className={cn(
                "h-5 text-xs font-medium px-2 border-0",
                item.currentStepCode === 'B1' ? "bg-soft text-primary" :
                item.currentStepCode === 'B3' ? "bg-warn-soft text-warn" :
                "bg-done-soft text-done"
              )}
            >
              {t(`queueItem.steps.${item.currentStepCode}`)}
            </Badge>

            {/* Payment Status */}
            {isPaid ? (
              <div className="flex items-center gap-1 text-xs font-bold text-done bg-done-soft px-2 py-0.5 rounded-full">
                <CheckCircleIcon size={12} weight="fill" />
                {t('queueItem.paid')}
              </div>
            ) : mustPay ? (
              <div className="flex items-center gap-1 text-xs font-bold text-warn bg-warn-soft px-2 py-0.5 rounded-full">
                <ClockIcon size={12} weight="fill" />
                {t('queueItem.awaiting')}
              </div>
            ) : (
              <div className="flex items-center gap-1 text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                <CircleIcon size={12} />
                {t('queueItem.notCreated')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-border flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground font-medium">{t('queueItem.pendingAmount')}</span>
          <span className={cn(
            "text-sm font-bold",
            item.pendingAmount > 0 ? "text-primary" : "text-muted-foreground"
          )}>
            {formats.money(item.pendingAmount)}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-foreground font-medium">{t('queueItem.createdAt')}</span>
          <span className="text-xs font-medium text-muted-ink">
            {formats.time(item.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
