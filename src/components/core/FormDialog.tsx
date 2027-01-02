'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from './Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface FormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description?: React.ReactNode;
  /** The word on the button says what happens, never "OK". */
  submitLabel: string;
  onSubmit: () => void;
  isBusy?: boolean;
  /** Why it cannot be sent yet. Shown next to the button. */
  blocked?: string | null | false;
  isDestructive?: boolean;
  isWide?: boolean;
  /** More buttons, left of the main one. */
  extra?: React.ReactNode;
  children?: React.ReactNode;
}

/** A question or a form in front of the page. Enter sends it, Esc closes it. */
export function FormDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  submitLabel,
  onSubmit,
  isBusy = false,
  blocked,
  isDestructive = false,
  isWide = false,
  extra,
  children,
}: FormDialogProps) {
  const t = useTranslations('ui');
  const reasonId = useId();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(isWide && 'max-w-180')}
        {...(!description && { 'aria-describedby': undefined })}
      >
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            // A dialog inside a form's page: React would send that form too
            event.stopPropagation();
            // The page never hears of half a date or one out of range: sending now would use another day
            const wrongDate = event.currentTarget.querySelector<HTMLElement>('[data-wrong-date]');
            if (wrongDate) wrongDate.focus();
            else if (!blocked && !isBusy) onSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription asChild>
                <div>{description}</div>
              </DialogDescription>
            )}
          </DialogHeader>
          {children && <div className="grid gap-4">{children}</div>}
          <DialogFooter className="flex-wrap">
            {blocked && (
              <p id={reasonId} className="mr-auto flex-1 basis-40 text-sm text-muted-foreground">
                {blocked}
              </p>
            )}
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {t('cancel')}
            </Button>
            {extra}
            <Button
              type="submit"
              variant={isDestructive ? 'destructive' : 'default'}
              disabled={!!blocked || isBusy}
              aria-describedby={blocked ? reasonId : undefined}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
