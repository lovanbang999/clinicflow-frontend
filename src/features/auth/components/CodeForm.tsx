'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/clinic/fields';
import { Notice } from '@/components/clinic/Notice';
import { Button } from '@/components/ui/button';
import type { SentCode } from '../api/phone';

interface CodeFieldProps {
  sent: SentCode;
  value: string;
  onValueChange: (code: string) => void;
  error?: string | null;
  /** Null while a new code may not be asked for yet. */
  onResend: () => void;
  isBusy: boolean;
}

export const CODE_LENGTH = 6;

/** The code from the text message, and asking for another one. */
export function CodeField({ sent, value, onValueChange, error, onResend, isBusy }: CodeFieldProps) {
  const t = useTranslations('phoneLogin');
  const [secondsLeft, setSecondsLeft] = useState(sent.resendSeconds);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((left) => Math.max(0, left - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid gap-4">
      {sent.demoCode ? (
        <Notice title={t('demo')}>{t('demoText', { code: sent.demoCode })}</Notice>
      ) : (
        sent.isSimulated && <Notice title={t('simulated')}>{t('simulatedText')}</Notice>
      )}
      <TextField
        label={t('code')}
        hint={t('codeHint', { minutes: sent.minutes })}
        error={error}
        value={value}
        onValueChange={(next) => onValueChange(next.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
      />
      <Button
        type="button"
        variant="ghost"
        className="justify-self-start"
        disabled={secondsLeft > 0 || isBusy}
        onClick={onResend}
      >
        {secondsLeft > 0 ? t('resendIn', { seconds: secondsLeft }) : t('resend')}
      </Button>
      <p className="text-sm text-muted-foreground">{t('neverShare')}</p>
    </div>
  );
}
