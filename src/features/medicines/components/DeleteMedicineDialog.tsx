'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { WarningIcon, TrashIcon } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { type AdminMedicine } from '@/features/medicines/api/admin-medicines';

type Props = {
  medicine: AdminMedicine | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: (id: string) => Promise<void>;
};

export function DeleteMedicineDialog({ medicine, open, onOpenChange, onConfirm }: Props) {
  const t = useTranslations('adminMedicines.deleteMedicine');
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!medicine) return;
    setDeleting(true);
    try {
      await onConfirm(medicine.id);
      onOpenChange(false);
    } catch {
      // Handled by hook
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-destructive-soft text-destructive flex items-center justify-center shrink-0">
              <WarningIcon size={20} weight="fill" />
            </div>
            <DialogTitle className="text-destructive">{t('title')}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-6 py-5">
          <p className="text-sm text-muted-foreground">
            {t('message', { name: medicine?.genericName ?? '' })}
          </p>
          <p className="text-xs text-muted-foreground mt-2">{t('warning')}</p>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border">
          <button
            onClick={() => onOpenChange(false)}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-muted-foreground border border-border hover:bg-surface transition-all cursor-pointer bg-card"
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={deleting}
            className="flex items-center gap-2 px-5 py-2 bg-destructive text-card rounded-xl text-sm font-semibold hover:bg-destructive/90 transition-all shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {deleting ? (
              <><span className="size-4 rounded-full border-2 border-card/30 border-t-card animate-spin" />{t('deleting')}</>
            ) : (
              <><TrashIcon size={16} weight="fill" />{t('confirm')}</>
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
