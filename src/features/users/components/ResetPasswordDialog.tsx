'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { User } from '@/types';

interface ResetPasswordDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (user: User) => Promise<void>;
}

export function ResetPasswordDialog({ user, open, onOpenChange, onConfirm }: ResetPasswordDialogProps) {
  const t = useTranslations('staff.temporaryPassword');
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!user) return;
    setIsLoading(true);
    await onConfirm(user);
    setIsLoading(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('resetTitle', { name: user?.fullName ?? '' })}</AlertDialogTitle>
          <AlertDialogDescription>{t('resetDescription')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading} className="cursor-pointer">
            {t('cancel')}
          </AlertDialogCancel>
          <Button
            onClick={() => void handleConfirm()}
            disabled={isLoading}
            className="bg-[#0f75bd] hover:bg-[#0b5c96]"
          >
            {t('reset')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
