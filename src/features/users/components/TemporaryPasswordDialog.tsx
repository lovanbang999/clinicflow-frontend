'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/core/Button';

export interface TemporaryPassword {
  fullName: string;
  username?: string | null;
  password: string;
}

interface TemporaryPasswordDialogProps {
  issued: TemporaryPassword | null;
  onClose: () => void;
}

/** The only moment the password can be read, so a click outside does not close it. */
export function TemporaryPasswordDialog({ issued, onClose }: TemporaryPasswordDialogProps) {
  const t = useTranslations('staff.temporaryPassword');
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!issued) return;
    // Not available outside https and localhost; the password stays selectable
    await navigator.clipboard?.writeText(issued.password).then(
      () => setIsCopied(true),
      () => {},
    );
  };

  return (
    <AlertDialog open={issued !== null}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('title', { name: issued?.fullName ?? '' })}</AlertDialogTitle>
          <AlertDialogDescription>{t('description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <dl className="space-y-3 rounded-xl border border-border p-4">
          <div>
            <dt className="text-xs text-muted-foreground">{t('username')}</dt>
            <dd className="font-mono text-base text-foreground">{issued?.username}</dd>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <dt className="text-xs text-muted-foreground">{t('password')}</dt>
              <dd className="select-all font-mono text-lg font-semibold text-foreground">
                {issued?.password}
              </dd>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
              {isCopied ? <CheckIcon /> : <CopyIcon />}
              {t(isCopied ? 'copied' : 'copy')}
            </Button>
          </div>
        </dl>
        <AlertDialogFooter>
          <AlertDialogAction
            className="cursor-pointer bg-primary hover:bg-primary/90"
            onClick={() => {
              setIsCopied(false);
              onClose();
            }}
          >
            {t('done')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
