'use client';

import { useTranslations } from 'next-intl';
import { SuspendAccountDialog } from '@/components/shared/SuspendAccountDialog';
import type { BackendUser } from '@/types';

interface SuspendDoctorDialogProps {
  doctor: BackendUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (doctor: BackendUser, reason: string) => void;
  loading?: boolean;
}

export function SuspendDoctorDialog({ doctor, ...dialogProps }: SuspendDoctorDialogProps) {
  const t = useTranslations('adminDoctors');

  if (!doctor) return null;

  const action = doctor.isActive ? 'suspend' : 'reinstate';

  return (
    <SuspendAccountDialog
      {...dialogProps}
      account={doctor}
      labels={{
        title: t(`suspendDialog.${action}Title`),
        description: t(`suspendDialog.${action}Desc`, { name: doctor.fullName || '' }),
        selfLockWarning: t('suspendDialog.selfLockWarning'),
        reason: t('suspendDialog.reasonLabel'),
        reasonPlaceholder: t('suspendDialog.reasonPlaceholder'),
        reasonRequired: t('suspendDialog.reasonRequired'),
        cancel: t('suspendDialog.cancel'),
        confirm: t(`moreMenu.${action}`),
      }}
    />
  );
}
