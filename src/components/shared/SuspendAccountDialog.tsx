'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { LockSimpleIcon, LockSimpleOpenIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { useAuthStore } from '@/lib/store/authStore';
import { cn } from '@/lib/utils';

export interface SuspendAccountLabels {
  title: string;
  description: string;
  selfLockWarning: string;
  reason: string;
  reasonPlaceholder: string;
  reasonRequired: string;
  cancel: string;
  confirm: string;
}

interface SuspendAccountDialogProps<TAccount> {
  account: TAccount;
  labels: SuspendAccountLabels;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (account: TAccount, reason: string) => void;
  loading?: boolean;
}

/** Suspends an active account (reason required) or reinstates a suspended one. */
export function SuspendAccountDialog<TAccount extends { id: string; isActive: boolean }>({
  account,
  labels,
  open,
  onOpenChange,
  onConfirm,
  loading = false,
}: SuspendAccountDialogProps<TAccount>) {
  const currentUser = useAuthStore((s) => s.user);
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setReason('');
        setTouched(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const isSuspending = account.isActive;
  const isSelf = currentUser?.id === account.id;
  const reasonError = touched && isSuspending && !reason.trim();
  const canConfirm = !isSelf && (!isSuspending || reason.trim().length > 0);

  const handleConfirm = () => {
    if (isSuspending) {
      setTouched(true);
      if (!reason.trim()) return;
    }
    onConfirm(account, reason.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3 mb-1">
            <div
              className={cn(
                'size-9 rounded-xl flex items-center justify-center shrink-0',
                isSuspending
                  ? 'bg-warn-soft text-warn'
                  : 'bg-done-soft text-done',
              )}
            >
              {isSuspending ? (
                <LockSimpleIcon size={20} weight="fill" />
              ) : (
                <LockSimpleOpenIcon size={20} weight="fill" />
              )}
            </div>
            <DialogTitle>
              {labels.title}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4">
          {/* Self-lock warning */}
          {isSelf && (
            <div className="flex items-start gap-3 p-3 bg-destructive-soft border border-destructive/25 rounded-xl">
              <WarningCircleIcon size={18} className="text-destructive mt-0.5 shrink-0" weight="fill" />
              <p className="text-sm text-destructive font-medium">
                {labels.selfLockWarning}
              </p>
            </div>
          )}

          {/* Description */}
          {!isSelf && (
            <p className="text-sm text-muted-ink">
              {labels.description}
            </p>
          )}

          {/* Reason input — only when suspending */}
          {isSuspending && !isSelf && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                {labels.reason}{' '}
                <span className="text-destructive">*</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setTouched(true);
                }}
                placeholder={labels.reasonPlaceholder}
                className={cn(
                  'w-full px-3 py-2 text-sm border rounded-xl resize-none focus:outline-none focus:ring-2 transition-all',
                  reasonError
                    ? 'border-destructive focus:ring-destructive/25 focus:border-destructive'
                    : 'border-border focus:ring-primary/25 focus:border-primary',
                )}
              />
              {reasonError && (
                <p className="text-xs text-destructive">{labels.reasonRequired}</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border">
          <button
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-muted-ink border border-border hover:bg-surface transition-all cursor-pointer disabled:opacity-50"
          >
            {labels.cancel}
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || !canConfirm}
            className={cn(
              'flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-primary-foreground transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
              isSuspending
                ? 'bg-warn hover:bg-warn/90 '
                : 'bg-done hover:bg-done/90 ',
            )}
          >
            {loading && (
              <span className="size-4 rounded-full border-2 border-card/30 border-t-card animate-spin" />
            )}
            {labels.confirm}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
