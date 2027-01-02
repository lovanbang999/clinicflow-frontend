'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

import { TextButton } from '@/components/core/TextLink';
import { Input } from '@/components/core/Input';
import { InlineError } from '@/components/core/InlineError';
import { Button } from '@/components/core/Button';
import { OTP_LENGTH, RESEND_COUNTDOWN } from './types';

interface StepOtpProps {
  email: string;
  isLoading: boolean;
  onSuccess: (code: string) => void;
  onVerifyApi: (email: string, code: string) => Promise<unknown>;
  onResendApi: (email: string) => Promise<unknown>;
}

export function StepOtp({ email, isLoading, onSuccess, onVerifyApi, onResendApi }: StepOtpProps) {
  const t = useTranslations('auth.forgotPassword');
  const tValidation = useTranslations('validation');

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');

  // Resend countdown
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN);
  const canResend = countdown <= 0;
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first box on mount
  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 100);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Helpers
  const focusNext = (i: number) => {
    if (i < OTP_LENGTH - 1) inputRefs.current[i + 1]?.focus();
  };
  const focusPrev = (i: number) => {
    if (i > 0) inputRefs.current[i - 1]?.focus();
  };

  // Handlers
  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setError('');
    if (digit) focusNext(index);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const next = [...otp];
        next[index] = '';
        setOtp(next);
      } else {
        focusPrev(index);
      }
    } else if (e.key === 'ArrowLeft') focusPrev(index);
    else if (e.key === 'ArrowRight') focusNext(index);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    setError('');
    const focus = pasted.length < OTP_LENGTH ? pasted.length : OTP_LENGTH - 1;
    inputRefs.current[focus]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      setError(tValidation('otp'));
      return;
    }
    try {
      await onVerifyApi(email, code);
      onSuccess(code);
    } catch {
      // error toast shown by useAuth; reset boxes
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = useCallback(async () => {
    if (!canResend || resending) return;
    try {
      setResending(true);
      await onResendApi(email);
      setOtp(Array(OTP_LENGTH).fill(''));
      setCountdown(RESEND_COUNTDOWN);
      inputRefs.current[0]?.focus();
    } catch {
      // toast already shown
    } finally {
      setResending(false);
    }
  }, [canResend, resending, email, onResendApi]);

  const otpFilled = otp.every((d) => d !== '');

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-2">
        <div
          role="group"
          aria-label={t('verifyOtpTitle')}
          className="grid grid-cols-6 gap-2"
          onPaste={handlePaste}
        >
          {otp.map((digit, index) => (
            <Input
              key={index}
              ref={(box) => {
                inputRefs.current[index] = box;
              }}
              aria-label={t('digit', { number: index + 1 })}
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              disabled={isLoading}
              autoComplete="one-time-code"
              aria-invalid={Boolean(error) || undefined}
              className="px-0 text-center font-semibold"
            />
          ))}
        </div>
        <InlineError>{error}</InlineError>
      </div>

      <Button type="submit" isBusy={isLoading} disabled={!otpFilled} className="w-full">
        {t(isLoading ? 'verifyingOtp' : 'verifyOtpButton')}
      </Button>

      <div className="grid justify-items-center gap-1 text-sm text-muted-foreground">
        <span>{t('noCode')}</span>
        {canResend ? (
          <TextButton onClick={handleResend} disabled={resending} className="py-1.5">
            {t(resending ? 'resendingOtp' : 'resendOtp')}
          </TextButton>
        ) : (
          <span className="py-1.5">{t('resendIn', { seconds: countdown })}</span>
        )}
      </div>
    </form>
  );
}
