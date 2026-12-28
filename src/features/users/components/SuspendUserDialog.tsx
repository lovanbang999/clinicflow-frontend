'use client';

import { useTranslations } from 'next-intl';
import { SuspendAccountDialog } from '@/components/shared/SuspendAccountDialog';
import type { User } from '@/types';

interface SuspendUserDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (user: User, reason: string) => void;
  loading?: boolean;
}

export function SuspendUserDialog({ user, ...dialogProps }: SuspendUserDialogProps) {
  const t = useTranslations('adminUsers');

  if (!user) return null;

  const action = user.isActive ? 'suspend' : 'reinstate';

  return (
    <SuspendAccountDialog
      {...dialogProps}
      account={user}
      labels={{
        title: t(`dialogs.${action}Title`),
        description: t(`dialogs.${action}Desc`, { name: user.fullName || '' }),
        selfLockWarning: t('dialogs.selfLockWarning'),
        reason: t('dialogs.reasonLabel'),
        reasonPlaceholder: t('dialogs.reasonPlaceholder'),
        reasonRequired: t('dialogs.reasonRequired'),
        cancel: t('dialogs.cancel'),
        confirm: t(`table.actions.${action}`),
      }}
    />
  );
}
