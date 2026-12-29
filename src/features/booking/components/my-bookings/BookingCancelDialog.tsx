'use client';

import { useTranslations } from 'next-intl';
import { WarningIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';

interface BookingCancelDialogProps {
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

const SUGGESTIONS = ['busy', 'better', 'otherTime', 'otherPlace'] as const;

export function BookingCancelDialog({ isOpen, isSubmitting, onClose, onConfirm }: BookingCancelDialogProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('booking');
  const [reason, setReason] = useState('');

  const handleClose = () => {
    setReason('');
    onClose();
  };

  const handleConfirm = () => {
    onConfirm(reason);
    setReason('');
  };

  if (!isOpen) return null;

  const isValid = reason.trim().length >= 10;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-foreground/40 backdrop-blur-sm">
      <div className="bg-card w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-xl overflow-hidden">
        {/* Drag indicator (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-fill-strong" />
        </div>

        {/* Header */}
        <div className="flex items-start gap-4 px-5 pt-6">
          <div className="w-11 h-11 rounded-2xl bg-destructive-soft flex items-center justify-center shrink-0">
            <WarningIcon size={22} weight="fill" className="text-destructive" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-foreground">{t('confirmCancel')}</h3>
            <p className="text-sm text-muted-foreground mt-1">{t('cancelWarning')}</p>
          </div>
          <button
            aria-label={tIcon('close')}
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-muted-ink transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Form Body */}
        <div className="px-5 pt-5 pb-2">
          <label className="block text-sm font-bold text-muted-ink mb-2">
            {t('cancelReason')}
          </label>
          
          {/* Quick Suggestions */}
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTIONS.map((key) => t(`cancelSuggestions.${key}`)).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setReason(suggestion)}
                disabled={isSubmitting}
                className="px-3 py-1.5 bg-surface border border-border text-xs font-medium text-muted-ink rounded-full hover:bg-destructive-soft hover:text-destructive hover:border-destructive/25 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <textarea
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isSubmitting}
            placeholder={t('cancelPlaceholder')}
            className="w-full min-h-[100px] p-3 rounded-xl border border-border bg-surface focus:bg-card focus:outline-none focus:ring-2 focus:ring-destructive/25 focus:border-destructive text-sm text-muted-ink resize-none transition-all placeholder:text-muted-foreground"
          />
        </div>

        {/* Actions */}
        <div className="px-5 pt-4 pb-6 flex gap-3">
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1 py-3 border border-border text-muted-ink text-sm font-bold rounded-2xl hover:bg-surface transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t('back')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting || !isValid}
            className="flex-2 flex items-center justify-center gap-2 py-3 bg-destructive hover:bg-destructive/90 text-card text-sm font-bold rounded-2xl transition-all shadow-lg cursor-pointer disabled:bg-fill-strong disabled:text-muted-foreground disabled:shadow-none disabled:cursor-not-allowed"
          >
            {isSubmitting ? t('processing') : t('cancelBooking')}
          </button>
        </div>
      </div>
    </div>
  );
}
