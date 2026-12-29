'use client';

import { useState } from 'react';
import { CheckIcon, CopyIcon, EnvelopeSimpleIcon, KeyIcon, UserIcon, WarningIcon } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface TempPasswordDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  tempPasswordData: {
    password?: string;
    fullName?: string;
    email?: string;
  } | null;
}

export function TempPasswordDisplayModal({
  isOpen,
  onClose,
  tempPasswordData
}: TempPasswordDisplayModalProps) {
  const t = useTranslations('receptionistPatients.tempPassword');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !tempPasswordData) return null;

  const { password = '', fullName = '', email = '' } = tempPasswordData;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success(t('copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      void err;
      toast.error(t('copyFailed'));
    }
  };

  const handleCopyAll = async () => {
    try {
      const textToCopy = `${t('fullName')}: ${fullName}\n${t('email')}: ${email}\n${t('password')}: ${password}`;
      await navigator.clipboard.writeText(textToCopy);
      toast.success(t('copiedAll'));
    } catch (err) {
      void err;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-2xl max-w-md w-full shadow-2xl p-6 relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        
        {/* Decorative top bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-primary rounded-t-2xl" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 mt-2">
          <div className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-primary shrink-0">
            <KeyIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[17px] font-bold text-foreground leading-tight">
              {t('title')}
            </h3>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              {t('subtitle')}
            </p>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-surface border border-border rounded-xl p-4 space-y-3.5 mb-5">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted-foreground">{t('fullName')}</p>
              <p className="text-xs font-semibold text-foreground truncate">{fullName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <EnvelopeSimpleIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted-foreground">{t('email')}</p>
              <p className="text-xs font-semibold text-foreground truncate">{email}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{t('password')}</p>
                <p className="text-lg font-mono font-bold text-lab select-all tracking-wider">
                  {password}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className={`h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all border cursor-pointer ${
                  copied 
                    ? 'bg-done-soft text-done border-done/25' 
                    : 'bg-card text-muted-ink hover:text-foreground border-border hover:border-input shadow-sm active:scale-95'
                }`}
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-3.5 h-3.5" />
                    {t('copiedShort')}
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3.5 h-3.5" />
                    {t('copy')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security Warning Alert */}
        <div className="bg-warn-soft border border-warn/25 rounded-xl p-3.5 flex gap-3 mb-6">
          <WarningIcon className="w-4 h-4 text-warn shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-warn leading-relaxed">
            {t('warning')}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex-1 h-11 bg-muted hover:bg-fill-strong text-muted-ink rounded-xl text-xs font-bold transition-colors cursor-pointer active:scale-[0.99]"
          >
            {t('copyAll')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold shadow-lg transition-all cursor-pointer active:scale-[0.99]"
          >
            {t('done')}
          </button>
        </div>

      </div>
    </div>
  );
}
